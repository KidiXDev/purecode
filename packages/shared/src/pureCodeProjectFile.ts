import * as Exit from "effect/Exit";
import * as Schema from "effect/Schema";

import { PureCodeProjectFile, PureCode_PROJECT_FILE_SCHEMA_URL } from "@purecode/contracts";

import { fromLenientJson } from "./schemaJson.ts";

export const PureCodeProjectFileFromJson = fromLenientJson(PureCodeProjectFile);

const decodePureCodeProjectFile = Schema.decodeExit(PureCodeProjectFileFromJson);

export function parsePureCodeProjectFile(contents: string): PureCodeProjectFile | null {
  const decoded = decodePureCodeProjectFile(contents);
  return Exit.isSuccess(decoded) ? decoded.value : null;
}

export function buildPureCodeProjectFileJsonSchema(): Record<string, unknown> {
  const document = Schema.toJsonSchemaDocument(PureCodeProjectFile, { onExcessProperty: "error" });
  const jsonSchema: Record<string, unknown> = {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    $id: PureCode_PROJECT_FILE_SCHEMA_URL,
    ...document.schema,
  };
  if (document.definitions && Object.keys(document.definitions).length > 0) {
    jsonSchema.$defs = document.definitions;
  }
  return jsonSchema;
}
