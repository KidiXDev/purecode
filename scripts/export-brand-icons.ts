#!/usr/bin/env node

import { copyFile, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

import { BRAND_ASSET_PATHS, resolveWebIconOverrides } from "./lib/brand-assets.ts";
import { encodePngIco, WINDOWS_ICON_SIZES } from "./lib/icon-export.ts";

const root = join(import.meta.dirname, "..");
const check = process.argv.includes("--check");
const mark = await readFile(join(root, "assets/prod/logo.svg"), "utf8");
const variants = {
  development: "#192b37",
  nightly: "#23243c",
  production: "#142322",
} as const;

async function output(path: string, contents: Buffer) {
  const target = join(root, path);
  if (check) {
    if (!(await readFile(target)).equals(contents)) throw new Error(`Stale icon: ${path}`);
  } else {
    await writeFile(target, contents);
  }
}

for (const [variant, background] of Object.entries(variants)) {
  const isMacIcon = (name: string) =>
    name.endsWith("MacIconPng") || name.endsWith("DesktopIconPng");
  const render = (size: number, mac = false) =>
    sharp(
      Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128">
          <rect x="${mac ? 12.5 : 0}" y="${mac ? 12.5 : 0}" width="${mac ? 103 : 128}" height="${mac ? 103 : 128}" rx="25" fill="${background}"/>
          ${mark.replace("<svg ", '<svg x="12" y="12" ').replace('width="128" height="128"', 'width="104" height="104"')}
        </svg>`,
      ),
    )
      .png()
      .toBuffer();

  for (const [name, path] of Object.entries(BRAND_ASSET_PATHS)) {
    if (!name.startsWith(variant)) continue;
    if (path.endsWith(".ico")) {
      const renderings = await Promise.all(
        WINDOWS_ICON_SIZES.map(async (size) => ({ size, contents: await render(size) })),
      );
      await output(path, encodePngIco(renderings));
    } else {
      const size = Number(/-(\d+)(?:x\d+)?\.png$/.exec(path)?.[1]);
      if (!size) throw new Error(`Could not determine icon size: ${path}`);
      await output(path, await render(size, isMacIcon(name)));
    }
  }
}

for (const brand of ["development", "production"] as const) {
  const directory = brand === "production" ? "apps/marketing/public" : "apps/web/public";
  for (const { sourceRelativePath, targetRelativePath } of resolveWebIconOverrides(
    brand,
    directory,
  )) {
    if (check) {
      await output(targetRelativePath, await readFile(join(root, sourceRelativePath)));
    } else {
      await copyFile(join(root, sourceRelativePath), join(root, targetRelativePath));
    }
  }
}
