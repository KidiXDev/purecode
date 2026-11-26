import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Path from "effect/Path";
import * as Schema from "effect/Schema";

import { PureCode_PROJECT_FILE_NAME, type PureCodeProjectFile } from "@purecode/contracts";
import { PureCodeProjectFileFromJson } from "@purecode/shared/pureCodeProjectFile";

const decodePureCodeProjectFileJson = Schema.decodeEffect(PureCodeProjectFileFromJson);

export class PureCodeProjectFileLoadError extends Schema.TaggedError<PureCodeProjectFileLoadError>()(
  "PureCodeProjectFileLoadError",
  {
    operation: Schema.Literals(["read", "decode"]),
    workspaceRoot: Schema.String,
    filePath: Schema.String,
    cause: Schema.Defect(),
  },
) {
  override get message(): string {
    return `Failed to ${this.operation} ${PureCode_PROJECT_FILE_NAME} at ${this.filePath}.`;
  }
}

export class PureCodeProjectFileLoader extends Context.Service<
  PureCodeProjectFileLoader,
  {
    /** Never fails; missing/unreadable/invalid files return none, with warnings for invalid files. */
    readonly load: (workspaceRoot: string) => Effect.Effect<Option.Option<PureCodeProjectFile>>;
  }
>()("purecode/project/PureCodeProjectFileLoader") {}

const logPureCodeProjectFileLoadError = (error: PureCodeProjectFileLoadError) =>
  Effect.logWarning(error).pipe(
    Effect.annotateLogs({
      operation: error.operation,
      workspaceRoot: error.workspaceRoot,
      filePath: error.filePath,
      errorTag: error._tag,
    }),
  );

/** @public */
export const make = Effect.gen(function* () {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;

  const load: PureCodeProjectFileLoader["Service"]["load"] = Effect.fn("PureCodeProjectFileLoader.load")(
    function* (workspaceRoot) {
      const filePath = path.join(workspaceRoot, PureCode_PROJECT_FILE_NAME);
      const raw = yield* fileSystem.readFileString(filePath).pipe(
        Effect.asSome,
        Effect.catchTags({
          PlatformError: (error) =>
            error.reason._tag === "NotFound"
              ? Effect.succeed(Option.none<string>())
              : logPureCodeProjectFileLoadError(
                  new PureCodeProjectFileLoadError({
                    operation: "read",
                    workspaceRoot,
                    filePath,
                    cause: error,
                  }),
                ).pipe(Effect.as(Option.none<string>())),
        }),
      );
      if (Option.isNone(raw)) {
        return Option.none<PureCodeProjectFile>();
      }
      return yield* decodePureCodeProjectFileJson(raw.value).pipe(
        Effect.asSome,
        Effect.catchTags({
          SchemaError: (error) =>
            logPureCodeProjectFileLoadError(
              new PureCodeProjectFileLoadError({
                operation: "decode",
                workspaceRoot,
                filePath,
                cause: error,
              }),
            ).pipe(Effect.as(Option.none<PureCodeProjectFile>())),
        }),
      );
    },
  );

  return PureCodeProjectFileLoader.of({ load });
});

export const layer = Layer.effect(PureCodeProjectFileLoader, make);
