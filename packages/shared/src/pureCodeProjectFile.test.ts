import * as Schema from "effect/Schema";
import { describe, expect, it } from "vite-plus/test";

import { parsePureCodeProjectFile, PureCodeProjectFileFromJson } from "./pureCodeProjectFile.ts";

const decodeJson = Schema.decodeUnknownSync(PureCodeProjectFileFromJson);

describe("PureCodeProjectFileFromJson", () => {
  it("decodes lenient JSONC with comments and trailing commas", () => {
    const decoded = decodeJson(`{
      // team scripts
      "iconPath": "assets/logo.svg",
      "scripts": [
        { "name": "Dev", "command": "pnpm dev", "stopOnSettle": true, },
      ],
    }`);

    expect(decoded.iconPath).toBe("assets/logo.svg");
    expect(decoded.scripts?.[0]).toEqual({ name: "Dev", command: "pnpm dev", stopOnSettle: true });
  });
});

describe("parsePureCodeProjectFile", () => {
  it("reads project defaults from JSONC with a URL in a block comment", () => {
    expect(
      parsePureCodeProjectFile(`{
        /* See https://raw.githubusercontent.com/KidiXDev/purecode/main/docs/user/schema/purecode.json */
        "defaultThreadEnvMode": "worktree"
      }`),
    ).toEqual({ defaultThreadEnvMode: "worktree" });
  });
});
