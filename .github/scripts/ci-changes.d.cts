interface WorkspacePackage {
  readonly name: string;
  readonly dir: string;
  readonly deps: ReadonlyArray<string>;
}

export function readWorkspace(): Array<WorkspacePackage>;

export function affectedWorkspaces(
  files: ReadonlyArray<string>,
  packages: ReadonlyArray<WorkspacePackage>,
): Array<string>;
