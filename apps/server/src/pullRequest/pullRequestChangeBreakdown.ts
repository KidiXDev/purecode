import type { PullRequestChangeBreakdown } from "@purecode/contracts";
import { summarizeChangedFiles } from "@purecode/shared/changedFileKind";
import type { ProviderFileStats } from "@purecode/source-control-core/server/PullRequestProvider";

export function toChangeBreakdown(stats: ProviderFileStats): PullRequestChangeBreakdown {
  if (stats.truncated) return null;
  return summarizeChangedFiles(stats.files);
}
