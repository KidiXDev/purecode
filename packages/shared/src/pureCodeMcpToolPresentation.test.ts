import { describe, expect, it } from "vite-plus/test";

import {
  PureCode_MCP_TOOL_NAMES,
  resolveT3McpSummaryAction,
  resolvePureCodeMcpToolDefinition,
  resolvePureCodeMcpToolPresentation,
} from "./pureCodeMcpToolPresentation.ts";

describe("resolvePureCodeMcpToolPresentation", () => {
  it("recognizes every PureCode tool across provider prefixes and completion suffixes", () => {
    for (const tool of PureCode_MCP_TOOL_NAMES) {
      const presentation = resolvePureCodeMcpToolPresentation(tool);
      for (const prefix of [
        "mcp__purecode__",
        "mcp__purecode__",
        "mcp__purecode__",
        "PureCode-code.",
        "purecode.",
        "purecode-direct.",
        "mcp__purecode_direct__",
        "purecode/",
        "purecode:",
        "mcp_purecode_",
        "PureCode ",
        "purecode · ",
      ]) {
        expect(resolvePureCodeMcpToolPresentation(`${prefix}${tool} completed`), tool).toEqual(
          presentation,
        );
      }
      expect(resolvePureCodeMcpToolPresentation(`mcp__another-server__${tool}`), tool).toBeNull();
    }
  });

  it("matches OpenCode 2's per-thread server names, whose thread ids hold underscores", () => {
    expect(
      resolvePureCodeMcpToolPresentation("purecode-thread_opencode2-adapter_delegate_task")
        ?.displayName,
    ).toBe("Delegate a child task");
    expect(
      resolvePureCodeMcpToolPresentation("purecode-thread_opencode2-adapter_not_a_tool"),
    ).toBeNull();
  });
});

describe("resolvePureCodeMcpToolDefinition", () => {
  it("labels an action tool call as the action it ran", () => {
    expect(
      resolvePureCodeMcpToolDefinition("mcp__purecode__preview_act", { action: "type" })?.labels,
    ).toEqual(resolvePureCodeMcpToolDefinition("preview_type")?.labels);
    expect(
      resolvePureCodeMcpToolDefinition("purecode_thread_transfer", { action: "fork" })?.displayName,
    ).toBe(resolvePureCodeMcpToolDefinition("purecode_thread_fork")?.displayName);
    expect(resolvePureCodeMcpToolDefinition("preview_act", { action: "unknown" })?.labels[2]).toBe(
      "Used",
    );
  });
});

describe("resolveT3McpSummaryAction", () => {
  it("summarizes an action tool by the action each call ran", () => {
    expect(resolveT3McpSummaryAction("mcp__purecode__t3_queue", { action: "list" })).toBe(
      "queue-list",
    );
    expect(resolveT3McpSummaryAction("purecode_queue", { action: "edit" })).toBe("queue-edit");
    expect(resolveT3McpSummaryAction("purecode_thread_transfer", { action: "status" })).toBe(
      "thread-transfers",
    );
    expect(resolveT3McpSummaryAction("purecode_thread_configure", {})).toBe("thread-configuration");
    expect(resolveT3McpSummaryAction("schedule_task", { scheduledTaskId: "task-1" })).toBe(
      "schedule-update",
    );
    expect(resolveT3McpSummaryAction("delegate_task", { task: "x" })).toBe("delegate");
  });
});
