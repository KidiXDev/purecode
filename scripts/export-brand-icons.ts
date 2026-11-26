#!/usr/bin/env node

import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Path from "effect/Path";
import * as Schema from "effect/Schema";
import { Command, Flag } from "effect/cli";
import sharp from "sharp";

import { BRAND_ASSET_PATHS, resolveWebIconOverrides } from "./lib/brand-assets.ts";
import { encodePngIco, WINDOWS_ICON_SIZES } from "./lib/icon-export.ts";

class BrandIconError extends Schema.TaggedError<
  BrandIconError,
  { readonly brand: unique symbol }
>()("BrandIconError", {
  message: Schema.String,
  cause: Schema.optional(Schema.Defect()),
}) {}

const variants = {
  development: "#192b37",
  nightly: "#23243c",
  production: "#142322",
} as const;

const exportBrandIcons = Effect.fn("exportBrandIcons")(function* ({ check }: { check: boolean }) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = path.join(import.meta.dirname, "..");
  const mark = yield* fs.readFileString(path.join(root, "assets/prod/logo.svg"));

  const output = Effect.fn("exportBrandIcons.output")(function* (
    relativePath: string,
    contents: Uint8Array,
  ) {
    const target = path.join(root, relativePath);
    if (check) {
      const existing = yield* fs.readFile(target);
      if (!Buffer.from(existing).equals(contents)) {
        return yield* new BrandIconError({ message: `Stale icon: ${relativePath}` });
      }
    } else {
      yield* fs.writeFile(target, contents);
    }
  });

  for (const [variant, background] of Object.entries(variants)) {
    const isMacIcon = (name: string) =>
      name.endsWith("MacIconPng") || name.endsWith("DesktopIconPng");
    const render = (size: number, mac = false) =>
      Effect.tryPromise({
        try: () =>
          sharp(
            Buffer.from(
              `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128">
            <rect x="${mac ? 12.5 : 0}" y="${mac ? 12.5 : 0}" width="${mac ? 103 : 128}" height="${mac ? 103 : 128}" rx="25" fill="${background}"/>
            ${mark.replace("<svg ", '<svg x="12" y="12" ').replace('width="128" height="128"', 'width="104" height="104"')}
          </svg>`,
            ),
          )
            .png()
            .toBuffer(),
        catch: (cause) =>
          new BrandIconError({ message: `Could not render ${variant} icon at ${size}px`, cause }),
      });

    for (const [name, relativePath] of Object.entries(BRAND_ASSET_PATHS)) {
      if (!name.startsWith(variant)) continue;
      if (relativePath.endsWith(".ico")) {
        const renderings = yield* Effect.forEach(
          WINDOWS_ICON_SIZES,
          (size) => render(size).pipe(Effect.map((contents) => ({ size, contents }))),
          { concurrency: "unbounded" },
        );
        yield* output(relativePath, encodePngIco(renderings));
      } else {
        const size = Number(/-(\d+)(?:x\d+)?\.png$/.exec(relativePath)?.[1]);
        if (!size)
          return yield* new BrandIconError({
            message: `Could not determine icon size: ${relativePath}`,
          });
        yield* output(relativePath, yield* render(size, isMacIcon(name)));
      }
    }
  }

  for (const brand of ["development", "production"] as const) {
    const directory = brand === "production" ? "apps/marketing/public" : "apps/web/public";
    for (const { sourceRelativePath, targetRelativePath } of resolveWebIconOverrides(
      brand,
      directory,
    )) {
      const source = path.join(root, sourceRelativePath);
      if (check) {
        yield* output(targetRelativePath, yield* fs.readFile(source));
      } else {
        yield* fs.copyFile(source, path.join(root, targetRelativePath));
      }
    }
  }
});

const command = Command.make(
  "export-brand-icons",
  { check: Flag.Boolean("check") },
  exportBrandIcons,
);

if (import.meta.main) {
  Command.run(command, { version: "0.0.0" }).pipe(
    Effect.provide(NodeServices.layer),
    NodeRuntime.runMain,
  );
}
