import { render } from "../../../test/render";
import { DEFAULT_SERVER_SETTINGS, type ServerObservability } from "@purecode/contracts";
import { describe, expect, it, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";

const { state, updateSettings, checkOtlpEndpoint, checkOtlpEndpointCommand } = vi.hoisted(() => ({
  state: {
    observability: {} as typeof DEFAULT_SERVER_SETTINGS.observability,
    serverConfig: { environment: { capabilities: {} } } as {
      environment: { capabilities: { otlpEndpointCheck?: boolean } };
      observability?: ServerObservability;
    },
  },
  updateSettings: vi.fn(async () => ({ _tag: "Success" as const, value: undefined })),
  checkOtlpEndpoint: vi.fn(async (_request: unknown) => ({
    _tag: "Success" as const,
    value: { _tag: "Accepted" as const, latencyMs: 12 },
  })),
  checkOtlpEndpointCommand: { permissionAtom: () => null },
}));

vi.mock(import("@effect/atom-react"), async (original) => ({
  ...(await original()),
  useAtomValue: (() => true) as never,
}));
vi.mock(import("../../state/use-atom-command"), async (original) => ({
  ...(await original()),
  useAtomCommand: ((command: unknown) =>
    command === "updateSettings"
      ? updateSettings
      : command === checkOtlpEndpointCommand
        ? checkOtlpEndpoint
        : vi.fn()) as never,
}));
vi.mock(import("../../state/server"), async (original) => {
  const actual = await original();
  return {
    ...actual,
    serverEnvironment: {
      ...actual.serverEnvironment,
      updateSettings: "updateSettings",
      checkOtlpEndpoint: checkOtlpEndpointCommand,
    } as unknown as typeof actual.serverEnvironment,
  };
});
vi.mock(import("./SettingsScopeContext"), async (original) => ({
  ...(await original()),
  useSettingsScope: (() => ({
    scope: { kind: "environment" },
    environment: {
      environmentId: "env",
      label: "MAC1",
      serverConfig: state.serverConfig,
    },
  })) as never,
}));
vi.mock(import("./useScopedSettings"), async (original) => ({
  ...(await original()),
  useScopedSettings: ((select: (settings: typeof state) => unknown) => select(state)) as never,
}));

import { TelemetryExportSettings } from "./TelemetryExportSettings";

function setup() {
  updateSettings.mockClear();
  checkOtlpEndpoint.mockReset();
  state.serverConfig = { environment: { capabilities: {} } };
}

describe("TelemetryExportSettings", () => {
  it("saves only the user's own edit after another client changed the field", async () => {
    setup();
    state.observability = {
      ...DEFAULT_SERVER_SETTINGS.observability,
      otlpLogsUrl: "http://old/v1/logs",
    };
    await using screen = await render(<TelemetryExportSettings />);

    const { container } = screen;
    const field = (id: string) => container.querySelector<HTMLInputElement>(`#${id}`)!;
    async function replace(id: string, value: string) {
      await userEvent.clear(field(id));
      await userEvent.type(field(id), value);
    }
    await replace("otlpLogsUrl", "http://draft/v1/logs");
    await replace("otlpLogsUrl", "http://old/v1/logs");
    state.observability = { ...state.observability, otlpLogsUrl: "http://other/v1/logs" };
    await screen.rerender(<TelemetryExportSettings />);
    await replace("otlpLogsUrl", "http://new/v1/logs");
    const save = [...container.querySelectorAll("button")].find(
      (button) => button.textContent === "Save",
    )!;
    await userEvent.click(save);

    expect(updateSettings).toHaveBeenCalledExactlyOnceWith({
      environmentId: "env",
      input: { patch: { observability: { otlpLogsUrl: "http://new/v1/logs" } } },
    });
    expect(container.textContent).toContain("Saved. Restart the server to apply.");
  });

  it("reports and tests the endpoint the environment set over an empty setting", async () => {
    setup();
    state.observability = { ...DEFAULT_SERVER_SETTINGS.observability, otlpLogsUrl: "" };
    state.serverConfig = {
      environment: { capabilities: { otlpEndpointCheck: true } },
      observability: {
        logsDirectoryPath: "/tmp/logs",
        localTracingEnabled: true,
        otlpLogsUrl: "http://collector/v1/logs",
        otlpLogsSource: "environment",
        otlpLogsVariable: "OTEL_EXPORTER_OTLP_ENDPOINT",
        otlpTracesEnabled: false,
        otlpMetricsEnabled: false,
        otlpLogsEnabled: true,
      },
    };
    await using screen = await render(<TelemetryExportSettings />);

    await expect
      .element(screen.getByText("Set by environment · Connected · 12 ms"))
      .toBeInTheDocument();
    await expect
      .element(
        screen.getByText("Running: http://collector/v1/logs from OTEL_EXPORTER_OTLP_ENDPOINT"),
      )
      .toBeInTheDocument();
    expect(checkOtlpEndpoint).toHaveBeenCalledExactlyOnceWith({
      environmentId: "env",
      input: { signal: "logs", url: "http://collector/v1/logs" },
    });
    expect(screen.container.querySelector<HTMLInputElement>("#otlpLogsUrl")!.value).toBe("");

    await userEvent.click(screen.getByRole("button", { name: "Test" }).first());

    expect(checkOtlpEndpoint).toHaveBeenCalledTimes(2);
    expect(checkOtlpEndpoint).toHaveBeenLastCalledWith({
      environmentId: "env",
      input: { signal: "logs", url: "http://collector/v1/logs" },
    });
  });

  it("can test a corrected URL and reports only the latest attempt when a URL is reused", async () => {
    setup();
    state.observability = { ...DEFAULT_SERVER_SETTINGS.observability, otlpLogsUrl: "" };
    state.serverConfig = { environment: { capabilities: { otlpEndpointCheck: true } } };
    const first = Promise.withResolvers<Awaited<ReturnType<typeof checkOtlpEndpoint>>>();
    const corrected = Promise.withResolvers<Awaited<ReturnType<typeof checkOtlpEndpoint>>>();
    const latest = Promise.withResolvers<Awaited<ReturnType<typeof checkOtlpEndpoint>>>();
    checkOtlpEndpoint
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(corrected.promise)
      .mockReturnValueOnce(latest.promise);
    await using screen = await render(<TelemetryExportSettings />);

    const logs = screen.getByLabelText("Logs endpoint");
    const testLogs = screen.getByRole("button", { name: "Test" }).first();
    await userEvent.fill(logs, "http://first/v1/logs");
    await userEvent.click(testLogs);
    await expect.element(testLogs).toBeDisabled();

    await userEvent.fill(logs, "http://corrected/v1/logs");
    await expect.element(testLogs).toBeEnabled();
    await userEvent.click(testLogs);
    await expect.element(testLogs).toBeDisabled();

    await userEvent.fill(logs, "http://first/v1/logs");
    await userEvent.click(testLogs);
    await expect.element(testLogs).toBeDisabled();

    corrected.resolve({ _tag: "Success", value: { _tag: "Accepted", latencyMs: 22 } });
    first.resolve({ _tag: "Success", value: { _tag: "Accepted", latencyMs: 11 } });
    latest.resolve({ _tag: "Success", value: { _tag: "Accepted", latencyMs: 33 } });

    await expect.element(screen.getByText("Connected · 33 ms")).toBeInTheDocument();
  });
});
