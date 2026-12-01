import { assert, it } from "@effect/vitest";

import {
  repositoryPathFromRemoteUrl,
  transportSafeSourceControlErrorValue,
} from "./SourceControlProvider.ts";

it("removes URL credentials, query parameters, and fragments from error transport values", () => {
  assert.strictEqual(
    transportSafeSourceControlErrorValue(
      "https://user:secret@example.test/org/repo/pull/42?token=secret#discussion",
    ),
    "https://example.test/org/repo/pull/42",
  );
});

it.each([
  ["git@github.com:T3Tools/purecode.git", "T3Tools/purecode"],
  ["git@github.com:/T3Tools/purecode.git", "T3Tools/purecode"],
  ["github.com:T3Tools/purecode.git", "T3Tools/purecode"],
  ["github.com:/T3Tools/purecode.git", "T3Tools/purecode"],
  ["gitlab.com:T3Tools/platform/purecode", "T3Tools/platform/purecode"],
  ["hg::user@host:Owner/Repo.git", null],
  ["https://github.com/T3Tools/purecode.git", "T3Tools/purecode"],
  ["https://github.com/T3Tools/purecode.git?view=compact", "T3Tools/purecode"],
  ["https://github.com/T3Tools/purecode.git#section", "T3Tools/purecode"],
  ["C:/repos/purecode", null],
  ["file:///tmp/T3Tools/purecode.git", null],
])("reads the repository path of %s", (remoteUrl, expected) => {
  assert.strictEqual(repositoryPathFromRemoteUrl(remoteUrl), expected);
});
