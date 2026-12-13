# Frontend design

The interface uses neutral grey and white surfaces with a restrained blue accent,
native system text, and system monospace for prompts and request metadata. Shared colors,
surfaces, typography, and interaction states live in `src/styles/global.css`.
Each redesigned page has a scoped stylesheet.

Sign-in uses a single column with an icon-free, word-by-word product introduction
and a compact account form. The **Ask about Guardrail** field looks up short
answers in a local product guide. A new question replaces the current answer;
unsupported questions explain the guide's scope. This is not a live model chat.
Enter submits, the question field retains focus, and account values are preserved.
The text reveals once per question, with **Show all** to finish immediately and
no replay control. Space is reserved while text appears, and screen readers get
the complete answer once. Motion is limited to typing and brief control-state
transitions; reduced-motion preferences disable the latter.

Overview is a compact operational dashboard. A single metric strip shows actual
request counts, blocked traffic, latency, and tokens. Traffic and triggered rules
follow directly below, without a promotional hero or illustration. The date range
and refresh controls request updated data from the dashboard API; loading and
failure states never substitute sample values.

The request list has keyboard-accessible **All requests** and **Needs review**
filters. Filtering uses the response's recent logs and suspicious requests;
it does not submit prompts or change workspace data. Screen readers receive the
result count when a filter changes. Provider and token usage use a native disclosure
to keep the default view focused. Charts include expandable data tables.

White surfaces, fine borders, compact headings, and restrained blue controls
keep the hierarchy clear. Metrics share one surface rather than a grid of decorated
cards. Outcome colors indicate status, and direct links open the playground,
policies, API keys, and request logs even when activity fails to load.

The brand is a plain text home link without a logo. Page titles identify the
actual task, and empty states explain the next action without decorative icons.
Teams and token packs use compact rows with their actions alongside the details.
The Playground opens directly to the prompt and results; longer request-flow
explanations in Help and MandateFlow use native expandable sections.

The workspace has grouped navigation, URL-backed views, a keyboard-accessible
page-jump dialog, light/dark themes, and a mobile drawer. Route-level lazy
imports keep dashboard charts and secondary views out of the initial login
bundle. Dashboard and playground data comes from existing application APIs;
preview requests and browser test fixtures are explicitly illustrative.

The same components and tokens now cover every workspace view: security,
memory, observability, provenance, account, team, billing, administration, and
documentation. `src/components/ui.tsx` supplies labels, panels, tables, notices,
buttons, empty/loading states, and native modal dialogs. Dialogs keep keyboard
focus inside, return it on dismissal, and preserve their content while exiting.
Destructive actions use contextual confirmations; pending actions stay disabled.

Motion uses shared 120/220/320 ms durations and a consistent easing curve.
Drawers move as a single surface, and dialogs have coordinated backdrop/entry/exit
motion. Buttons and disclosure controls use brief transitions; changing pages or
the theme does not animate the workspace content. Internal settings links scroll within the
workspace; changing a view resets scroll immediately. Reduced-motion users
receive immediate state changes. Overview has no sequenced animation.

Health displays actual endpoint checks, optional dependency configuration,
provider circuit states, and last-check times. It does not invent uptime history.
Billing displays the backend's one-time token packs and real purchase records.
Evidence metrics and downloadable reports remain in the documentation view,
with benchmark scope explicitly identified.

Design research:

- [Linear: a calmer interface](https://linear.app/now/behind-the-latest-design-refresh) informed navigation hierarchy and quieter supporting surfaces.
- [Vercel Geist typography](https://vercel.com/geist/typography) informed a consistent heading, body, and metadata scale.
- [W3C form labels](https://www.w3.org/WAI/tutorials/forms/labels/) informed associated labels and native form behavior.
- [USWDS forms](https://designsystem.digital.gov/components/form/) and [Carbon empty states](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states) informed clear recovery and useful first-use states.
- [Carbon motion](https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview) and [choreography](https://www.carbondesignsystem.com/building-blocks/foundations/motion/choreography) informed shared timing and purposeful state transitions.
- [W3C modal dialogs](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) informed focus containment, Escape dismissal, and focus restoration.

Run `npm run typecheck`, `npm run build`, and `npm run test:frontend` after
changes. The browser tests cover desktop/mobile flows and run automated
accessibility checks on the redesigned surfaces; manual review remains useful
for keyboard ergonomics, readable copy, and visual quality.

The suite includes every authenticated view at 1440px and 375px in light and
dark themes, with WCAG-tagged axe checks and overflow assertions. Behavioral
tests cover scoped key creation/revocation, policy and Rego changes, skill
scan/upload/conflict review, account/security/password settings, pagination
and downloads, team membership, memory extraction and recall, live-feed
authentication/refetch, degraded health, and provenance evidence. All API
writes and payments in browser tests are synthetic, isolated fixtures.
