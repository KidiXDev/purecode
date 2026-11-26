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
  ["git@github.com:PureCodeTools/purecode.git", "PureCodeTools/purecode"],
  ["github.com:PureCodeTools/purecode.git", "PureCodeTools/purecode"],
  ["gitlab.com:PureCodeTools/platform/purecode", "PureCodeTools/platform/purecode"],
  ["https://github.com/PureCodeTools/purecode.git", "PureCodeTools/purecode"],
  ["https://github.com/PureCodeTools/purecode.git?view=compact", "PureCodeTools/purecode"],
  ["https://github.com/PureCodeTools/purecode.git#section", "PureCodeTools/purecode"],
  ["C:/repos/purecode", null],
])("reads the repository path of %s", (remoteUrl, expected) => {
  assert.strictEqual(repositoryPathFromRemoteUrl(remoteUrl), expected);
});
