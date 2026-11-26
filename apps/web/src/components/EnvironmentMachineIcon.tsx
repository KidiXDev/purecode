import type { EnvironmentMachineKind } from "@purecode/contracts";
import { msg } from "gt-react";
import { CloudIcon, LaptopIcon, MonitorIcon, ServerIcon, type LucideProps } from "lucide-react";
import type { CSSProperties, FunctionComponent, SVGProps } from "react";
import { cn } from "~/lib/utils";
import { LinuxIcon } from "./Icons";

function LucideLike(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    />
  );
}

function MacMiniIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <LucideLike {...props}>
      <rect width="18" height="12" x="3" y="6" rx="2.5" />
      <circle cx="7.5" cy="12" r="1" fill="currentColor" stroke="none" />
    </LucideLike>
  );
}

function MacStudioIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <LucideLike {...props}>
      <rect width="18" height="14" x="3" y="5" rx="2" />
      <path d="M7 15h.01M11 15h.01M15 15h.01" />
    </LucideLike>
  );
}

const ICON_BY_KIND: Record<EnvironmentMachineKind, FunctionComponent<LucideProps>> = {
  server: ServerIcon,
  cloud: CloudIcon,
  linux: LinuxIcon,
  desktop: MonitorIcon,
  laptop: LaptopIcon,
  "mac-mini": MacMiniIcon,
  "mac-studio": MacStudioIcon,
};

export const ENVIRONMENT_MACHINE_KIND_LABELS: Record<EnvironmentMachineKind, string> = {
  server: msg("Server"),
  cloud: msg("Cloud VM"),
  linux: msg("Linux/WSL"),
  desktop: msg("Desktop"),
  laptop: msg("Laptop"),
  "mac-mini": msg("Mini PC"),
  "mac-studio": msg("Workstation"),
};

export function environmentMachineIcon(
  kind: EnvironmentMachineKind,
): FunctionComponent<LucideProps> {
  return ICON_BY_KIND[kind];
}

/** A stable hue per environment, spread by the golden angle so neighbouring ids land far apart. */
export function environmentHue(environmentId: string): number {
  let hash = 0;
  for (let index = 0; index < environmentId.length; index += 1) {
    hash = (hash * 31 + environmentId.charCodeAt(index)) | 0;
  }
  return Math.round((Math.abs(hash) * 137.508) % 360);
}

/** With an environment id, the icon takes that environment's hue so machines read apart at a glance. */
export function EnvironmentMachineIcon({
  kind,
  environmentId,
  className,
  style,
  ...props
}: LucideProps & {
  readonly kind: EnvironmentMachineKind;
  readonly environmentId?: string | undefined;
}) {
  const Icon = ICON_BY_KIND[kind];
  if (environmentId === undefined) return <Icon className={className} style={style} {...props} />;
  return (
    <Icon
      className={cn(className, "env-tint")}
      style={{ ...style, "--env-hue": environmentHue(environmentId) } as CSSProperties}
      {...props}
    />
  );
}
