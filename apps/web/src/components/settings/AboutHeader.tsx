import { BugIcon, CodeIcon, TagIcon } from "lucide-react";
import { T } from "gt-react";
import type { ReactNode } from "react";

import { APP_BASE_NAME, APP_STAGE_LABEL, APP_VERSION, DESKTOP_DOWNLOAD_URL } from "../../branding";
import { PureCodeAppIcon } from "../PureCodeAppIcon";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

const REPOSITORY_URL = "https://github.com/KidiXDev/purecode";

function ExternalLinkButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button
      render={<a href={href} target="_blank" rel="noreferrer noopener" />}
      size="sm"
      variant="outline"
    >
      {children}
    </Button>
  );
}

export function AboutHeader() {
  const showStage = APP_STAGE_LABEL.trim().toLowerCase() !== "latest";
  return (
    <header className="flex flex-col items-center gap-4 rounded-2xl border bg-linear-to-b from-muted/60 to-transparent px-6 pt-8 pb-6 text-center">
      <PureCodeAppIcon className="size-20 rounded-3xl shadow-lg ring-1 ring-black/10 dark:ring-white/10" />
      <div className="flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">{APP_BASE_NAME}</h1>
          {showStage ? <Badge variant="outline">{APP_STAGE_LABEL}</Badge> : null}
        </div>
        <p className="text-sm text-muted-foreground">
          <T>A minimal GUI for coding agents.</T>
        </p>
        <code className="text-xs text-muted-foreground/80">v{APP_VERSION}</code>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <ExternalLinkButton href={REPOSITORY_URL}>
          <CodeIcon />
          <T>Source code</T>
        </ExternalLinkButton>
        <ExternalLinkButton href={DESKTOP_DOWNLOAD_URL}>
          <TagIcon />
          <T>Releases</T>
        </ExternalLinkButton>
        <ExternalLinkButton href={`${REPOSITORY_URL}/issues/new`}>
          <BugIcon />
          <T>Report an issue</T>
        </ExternalLinkButton>
      </div>
    </header>
  );
}
