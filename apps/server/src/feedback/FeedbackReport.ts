import { AgentFeedbackKind, AgentFeedbackTrace } from "@purecode/contracts";
import { resolvePureCodeMcpToolId } from "@purecode/shared/pureCodeMcpToolPresentation";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import * as Struct from "effect/Struct";

// Code points, as the scrubber caps them, so a valid input stays a valid report after redaction.
const FeedbackText = Schema.String.check(Schema.isMaxCodePoints(300));

/** Turns the outline of a requested report covers at least. */
export const FEEDBACK_TRACE_TURNS = 5;

const reportFields = {
  kind: AgentFeedbackKind,
  subject: Schema.String.annotate({
    description: "PureCode tool name, `purecode` command, or `general`.",
  }),
  expected: FeedbackText,
  actual: FeedbackText,
  workaround: FeedbackText.annotate({ description: "What you did instead, or empty." }),
  // Annotate before the default: an annotation after it never reaches the JSON schema.
  userRequested: Schema.Boolean.annotate({ description: "The user asked for this report." }).pipe(
    Schema.withDecodingDefaultKey(Effect.succeed(false)),
  ),
};

export const FeedbackInput = Schema.Struct({
  ...reportFields,
  turns: Schema.Int.check(Schema.isGreaterThanOrEqualTo(1))
    .annotate({
      description: "How many recent turns, counting this one, the problem spans.",
    })
    .pipe(Schema.withDecodingDefaultKey(Effect.succeed(1))),
});

export const FeedbackTrace = AgentFeedbackTrace;
export type FeedbackTrace = AgentFeedbackTrace;

const storedFields = {
  id: Schema.String,
  threadId: Schema.NullOr(Schema.String),
  createdAt: Schema.String,
  source: Schema.Literals(["mcp", "cli"]),
  sent: Schema.Boolean,
};

export const FeedbackReport = Schema.Struct({
  ...reportFields,
  ...storedFields,
  trace: Schema.NullOr(FeedbackTrace),
});

/** What `purecode_feedback` answers: the report, with only the size of what its trace attached. */
export const FeedbackSubmitResult = Schema.Struct({
  ...reportFields,
  ...storedFields,
  trace: Schema.NullOr(FeedbackTrace.mapFields(Struct.omit(["entries"]))),
});

export const FEEDBACK_AWAITING_APPROVAL_NOTE =
  "The user sees this report in a card and chooses there whether to send it and whether to include the conversation. Nothing is sent until they do, and you will not learn their choice. Do not wait for it or send it another way. Call again only if the user asks to change it; that shows a new card.";

/** What `purecode_feedback` answers for a requested report: shown to the user, not yet sent. */
export const FeedbackAwaitingApproval = Schema.Struct({
  status: Schema.Literal("awaiting_approval"),
  note: Schema.String,
});
export type FeedbackAwaitingApproval = typeof FeedbackAwaitingApproval.Type;

export const FEEDBACK_OFF_MESSAGE =
  "Agent feedback is off. Turn it on in PureCode under Settings > Labs, then try again.";

export class FeedbackOffError extends Schema.TaggedError<FeedbackOffError>()(
  "FeedbackOffError",
  {},
) {
  override get message() {
    return FEEDBACK_OFF_MESSAGE;
  }
}

export type FeedbackSource = "mcp" | "cli";

// Requested reports count when their card is shown, unprompted ones when stored.
export const MAX_REPORTS_PER_TURN = 3;
// Reports from no turn, such as `purecode feedback`, have no turn to count in.
export const MAX_REPORTS_OUTSIDE_TURNS_PER_HOUR = 10;

// One machine sends a problem (a subject and the failed call it follows) once in this long, so a
// day's reports of a problem count machines. Repeats are kept here and not sent.
export const REPEAT_REPORT_WINDOW_HOURS = 24;

export class FeedbackLimitError extends Schema.TaggedError<FeedbackLimitError>()(
  "FeedbackLimitError",
  { scope: Schema.Literals(["turn", "hour", "cards"]) },
) {
  override get message() {
    switch (this.scope) {
      case "turn":
        return `This turn already sent ${MAX_REPORTS_PER_TURN} agent feedback reports; nothing was sent.`;
      case "cards":
        return `This turn already showed the user ${MAX_REPORTS_PER_TURN} agent feedback reports to approve; nothing was shown.`;
      case "hour":
        return `This machine already sent ${MAX_REPORTS_OUTSIDE_TURNS_PER_HOUR} agent feedback reports outside a turn in the last hour; nothing was sent.`;
    }
  }
}

export class FeedbackNotRequestedError extends Schema.TaggedError<FeedbackNotRequestedError>()(
  "FeedbackNotRequestedError",
  { source: Schema.Literals(["mcp", "cli"]) },
) {
  override get message() {
    return this.source === "cli"
      ? "Agent feedback is set to When I ask: ask your agent in a thread to send it, so you can approve what is sent."
      : "Agent feedback is set to When I ask: send a report only when the user asks for one.";
  }
}

export class FeedbackStorageError extends Schema.TaggedError<FeedbackStorageError>()(
  "FeedbackStorageError",
  { cause: Schema.Defect() },
) {
  override get message() {
    return "Could not save agent feedback.";
  }
}

/** The MCP client label `purecode feedback` signs in with, so its reports count as `cli`. */
export const FEEDBACK_CLI_CLIENT_LABEL = "purecode feedback cli";

/** Listed `purecode` command paths a report may name. A CLI test keeps this in step with binCli. */
export const PureCode_CLI_COMMANDS: ReadonlyArray<string> = [
  "purecode",
  "purecode help",
  "purecode serve",
  "purecode app",
  "purecode pair",
  "purecode auth",
  "purecode auth connect-device",
  "purecode auth connect-device approve",
  "purecode auth connect-device list",
  "purecode auth connect-device revoke",
  "purecode auth pairing",
  "purecode auth pairing create",
  "purecode auth pairing list",
  "purecode auth pairing revoke",
  "purecode auth session",
  "purecode auth session issue",
  "purecode auth session list",
  "purecode auth session revoke",
  "purecode environment",
  "purecode environment link",
  "purecode environment list",
  "purecode environment unlink",
  "purecode browser",
  "purecode browser setup",
  "purecode project",
  "purecode project add",
  "purecode project remove",
  "purecode project rename",
  "purecode thread",
  "purecode thread list",
  "purecode thread start",
  "purecode thread send",
  "purecode thread show",
  "purecode feedback",
  "purecode feedback list",
  "purecode workflow",
  "purecode workflow start",
  "purecode workflow list",
  "purecode workflow show",
  "purecode workflow resume",
  "purecode workflow cancel",
  "purecode workflow signal",
  "purecode workflow withdraw",
  "purecode workflow questions",
  "purecode workflow hooks",
  "purecode workflow store",
  "purecode workflow store list",
  "purecode workflow store set",
  "purecode workflow store delete",
  "purecode up",
  "purecode status",
  "purecode service",
  "purecode service install",
  "purecode service restart",
  "purecode service uninstall",
  "purecode service status",
  "purecode service protect",
  "purecode update",
  "purecode install",
  "purecode uninstall",
  "purecode theme",
  "purecode theme set",
  "purecode theme clear",
  "purecode theme show",
  "purecode trace",
  "purecode trace summary",
  "purecode doctor",
  "purecode policy",
  "purecode policy show",
  "purecode policy check",
  "purecode policy templates",
  "purecode policy settings",
  "purecode triage",
  "purecode connect",
  "purecode connect link",
  "purecode connect login",
  "purecode connect logout",
  "purecode connect publish",
  "purecode connect status",
  "purecode connect unlink",
];

export type FeedbackInput = typeof FeedbackInput.Type;
export type FeedbackReport = typeof FeedbackReport.Type;

export const FEEDBACK_SUBJECT_MESSAGE =
  "Set subject to the exact PureCode tool name, the purecode command, or `general`.";

// The shared resolver knows the presented tools; the prefix covers the rest, such as these.
// Codex also registers `purecode-direct` for PureCode tools it keeps out of Code Mode.
const PureCode_PREFIX = /^(?:mcp__purecode(?:[-_]direct)?__|purecode(?:[-_]direct)?[.:/])/iu;

/** The bare name of a registered PureCode tool however a provider prefixed it, else undefined. */
export const resolveT3ToolName = (name: string, toolNames: ReadonlyArray<string>) => {
  const tool = resolvePureCodeMcpToolId(name) ?? name.replace(PureCode_PREFIX, "");
  if (toolNames.includes(tool)) return tool;
  // OpenCode 2 prefixes tools with `purecode-<thread>_`, underscores and all: the longest name wins.
  if (!/^purecode-/iu.test(name)) return undefined;
  return toolNames
    .filter((candidate) => name.endsWith(`_${candidate}`))
    .toSorted((a, b) => b.length - a.length)[0];
};

/** The stored subject, or undefined when the value names no PureCode tool, `purecode` command, or `general`. */
export const resolveFeedbackSubject = (value: string, toolNames: ReadonlyArray<string>) => {
  const subject = value.trim();
  if (subject === "general" || PureCode_CLI_COMMANDS.includes(subject)) return subject;
  return resolveT3ToolName(subject, toolNames);
};
