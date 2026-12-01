# Web app screenshots

These images show the actual React app rendered locally in a 1440 × 1000
desktop viewport; sign-in uses a full-page capture. Workspace views use the
synthetic data in `tests/frontend/fixtures.ts`. Names, usage
figures, prompts, and identifiers are test data, not a live customer account.

## Overview

![Overview with an illustrated guardrail example and workspace shortcuts](images/dashboard.png)

## Activity

Overview's activity summary explains the actual dashboard response, including
the share delivered and the counts for each blocked, limited, or failed outcome.
This capture is scrolled to that section; all values are synthetic test data.

![Activity at a glance with delivery rate, request metrics, and traffic charts](images/activity.png)

## Sign-in and interactive introduction

Sign-in has a typed introduction, an inline product-guide question field, and
the account form. The capture selects **Show all** so the complete introduction
is visible. Guide answers are local; model conversations require sign-in.

![Sign-in page with a typed introduction and inline product guide](images/sign-in.png)

## Skill Guard

![Skill Guard workspace with scanning and managed skill tools](images/skill-guard.png)

## Policies

![Workspace policy editor and guardrail controls](images/policy.png)

## Help and getting started

The help dialog and beginner guide are also captured in
`docs/images/page-help.png` and `docs/images/getting-started.png`.

![Contextual help explains the current page and suggests a next step](images/page-help.png)

![Getting started guide with a plain-language introduction and task links](images/getting-started.png)

## Refresh the images

From the repository root, install Node.js 22 and the frontend dependencies:

```bash
npm ci
npx playwright install chromium
npm run test:frontend -- tests/frontend/all-views.spec.ts tests/frontend/help.spec.ts tests/frontend/request-journey.spec.ts --project=desktop --workers=1
```

No API server or real credentials are needed. On Windows with Edge installed,
set `$env:PW_CHANNEL="msedge"` before running the tests.

After the tests pass, copy these generated files:

| Generated file | Committed image |
| --- | --- |
| `test-results/previews/dashboard-light-desktop.png` | `docs/images/dashboard.png` |
| `test-results/previews/activity-desktop.png` | `docs/images/activity.png` |
| `test-results/previews/sign-in-desktop.png` | `docs/images/sign-in.png` |
| `test-results/previews/skills-light-desktop.png` | `docs/images/skill-guard.png` |
| `test-results/previews/policy-light-desktop.png` | `docs/images/policy.png` |
| `test-results/previews/help-light-desktop.png` | `docs/images/page-help.png` |
| `test-results/previews/getting-started-desktop.png` | `docs/images/getting-started.png` |

Inspect every image before committing it. Use synthetic data and keep raw keys,
private email addresses, real prompts, and browser account details out of images.
