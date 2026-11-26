import { expect } from "e2e";

import { test, WEB } from "./purecode.ts";

test(
  "A seeded thread opens by its link and shows its history",
  WEB,
  async ({ purecode, app, screen }) => {
    const project = await purecode.project("demo");
    const thread = await purecode.thread({
      project,
      title: "Earlier work",
      messages: ["first", "second"],
    });
    await purecode.open(thread);

    await expect(screen.getByText("second fixture turn complete", { exact: false })).toBeVisible();
    await app.screenshot("thread");
  },
);
