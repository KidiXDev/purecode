# Contributing

Open an issue for a bug or start an [Ideas discussion](https://github.com/KidiXDev/purecode/discussions/categories/ideas)
for a feature request. For a bug report, include the PureCode version, your OS, and the steps to reproduce it.

## One problem per PR

Keep each PR focused on one change. Describe the problem, what you changed, and how you verified it.
Include screenshots or a short recording for visible changes.

## Setup

Follow the [development runbook](docs/operations/00_development.md#first-checkout). Before opening a PR,
run the same checks as CI from the repository root.

```sh
vp run fmt:check
vp run lint --deny-warnings
vp run typecheck
```

Run the tests that cover your change with `vp test run <files>`.

## Forks and branding

If you want changes outside our scope, you are welcome to fork the MIT-licensed source code. That license covers the source code only, not the **PureCode** name, wordmark, logos, or branding. Any fork or derivative project must use its own branding and make it unmistakably clear that it is unofficial and not affiliated with PureCode Using our name, wordmark, logo, or branding without making it unmistakably clear that your project is unofficial, or indicating that an unofficial project is an official version of PureCode, is unlawful and will be pursued to the full extent of the law. Truthful, plain-text attribution is fine; see [TRADEMARK.md](./TRADEMARK.md).
