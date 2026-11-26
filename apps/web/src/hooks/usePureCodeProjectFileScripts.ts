import {
  PureCode_PROJECT_FILE_NAME,
  type EnvironmentId,
  type PureCodeProjectFile,
  type PureCodeProjectFileScript,
} from "@purecode/contracts";
import { parsePureCodeProjectFile } from "@purecode/shared/pureCodeProjectFile";

import { useProjectFileQuery } from "~/components/files/projectFilesQueryState";

const NO_SCRIPTS: ReadonlyArray<PureCodeProjectFileScript> = [];

export interface PureCodeProjectFileState {
  status: "loading" | "missing" | "invalid" | "valid";
  file: PureCodeProjectFile | null;
  scripts: ReadonlyArray<PureCodeProjectFileScript>;
  refresh: () => void;
}

export function usePureCodeProjectFileState(
  environmentId: EnvironmentId,
  cwd: string | null,
): PureCodeProjectFileState {
  const query = useProjectFileQuery(
    environmentId,
    cwd ?? "",
    PureCode_PROJECT_FILE_NAME,
    cwd !== null,
  );
  const contents = query.data && !query.data.truncated ? query.data.contents : null;
  const isPending = query.isPending;
  const refresh = query.refresh;
  if (contents === null) {
    return {
      status: isPending ? "loading" : "missing",
      file: null,
      scripts: NO_SCRIPTS,
      refresh,
    } as const;
  }
  const file = parsePureCodeProjectFile(contents);
  if (file === null) {
    return { status: "invalid", file: null, scripts: NO_SCRIPTS, refresh } as const;
  }
  return { status: "valid", file, scripts: file.scripts ?? NO_SCRIPTS, refresh } as const;
}
