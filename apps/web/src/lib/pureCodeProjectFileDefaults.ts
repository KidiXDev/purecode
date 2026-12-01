import {
  PureCode_PROJECT_FILE_NAME,
  type EnvironmentId,
  type ProjectReadFileResult,
  type PureCodeProjectFile,
} from "@purecode/contracts";
import { parsePureCodeProjectFile } from "@purecode/shared/pureCodeProjectFile";
import { executeAtomQuery } from "@purecode/client-runtime/state/runtime";
import { AsyncResult } from "effect/reactivity";

import {
  getProjectFileQueryAtom,
  resolveProjectFileQueryData,
} from "~/components/files/projectFilesQueryState";
import { appAtomRegistry } from "~/rpc/atomRegistry";

function toPureCodeProjectFile(
  environmentId: EnvironmentId,
  workspaceRoot: string,
  result: ProjectReadFileResult | null,
): PureCodeProjectFile | null {
  const data = resolveProjectFileQueryData(
    environmentId,
    workspaceRoot,
    PureCode_PROJECT_FILE_NAME,
    result,
  );
  if (data === null || data.exists === false || data.truncated) return null;
  return parsePureCodeProjectFile(data.contents);
}

export async function readPureCodeProjectFile(
  environmentId: EnvironmentId,
  workspaceRoot: string,
  signal?: AbortSignal,
): Promise<PureCodeProjectFile | null> {
  const result = await executeAtomQuery(
    appAtomRegistry,
    getProjectFileQueryAtom(environmentId, workspaceRoot, PureCode_PROJECT_FILE_NAME),
    { reportDefect: false, reportFailure: false, signal },
  );
  return toPureCodeProjectFile(
    environmentId,
    workspaceRoot,
    result._tag === "Success" ? result.value : null,
  );
}

/** The project's purecode.json from an earlier read, or `undefined` when none has loaded yet. */
export function peekPureCodeProjectFile(
  environmentId: EnvironmentId,
  workspaceRoot: string,
): PureCodeProjectFile | null | undefined {
  const result = appAtomRegistry.get(
    getProjectFileQueryAtom(environmentId, workspaceRoot, PureCode_PROJECT_FILE_NAME),
  );
  return AsyncResult.isSuccess(result)
    ? toPureCodeProjectFile(environmentId, workspaceRoot, result.value)
    : undefined;
}
