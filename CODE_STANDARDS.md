# Code Standards

Adapted from non-linear's code standards for this Astro, TypeScript, and
React repository. Follow these standards when creating or changing code.

## Data and naming

- Use `snake_case` for application-owned properties and methods, from
  stored records through presentation.
- Preserve required framework, browser, and third-party names at their
  integration boundaries. Do not rename their configuration keys or APIs.
- Do not add casing adapters between application layers.
- Use named constants and dictionary references instead of repeated strings.
- Keep author-managed page and product content in the content collections.
- Keep stable record IDs and URLs independent of editable display titles.

## HTML identity

Begin each application-owned TypeScript or TSX file with a unique family
marker. In Astro files, place the marker inside the frontmatter block.

```ts
// -family="🌟"
```

- Every UI component identifies its outer rendered HTML element with a
  stable, nonempty `data-id`.
- Descendants need IDs when useful for interaction, inspection, or testing;
  every tag does not need an ID.
- `data-component` may classify a component, but does not replace `data-id`.
- Shared controls provide a default root ID and preserve caller-supplied IDs.
- Components delegating rendering use the delegated rendered root.
- Fragments identify each outer HTML element. Components without HTML
  output need no wrapper solely for identification.
- Keep family markers unique to their files. Do not add an indexing system
  solely to satisfy this convention.

## Files

- Keep code, types, constants, helpers, components, tests, and UI copy beside
  their owning feature. Group related files in feature folders.
- Put each component in its own file.
- Use `types.ts`, `constants.ts`, `helpers.ts`, and `text.json` companion
  files as responsibilities arise; do not create empty placeholders.
- Keep local types and type-only imports in `types.ts`. Use `import type`.
- Import concrete files directly. Do not create barrels.
- Keep React route entry files as aliases to their owning feature.
  Astro route files retain required frontmatter and route generation;
  extract substantial views or interaction logic into dedicated files.
- Put visible interface copy in the nearest `text.json`. Editorial page
  content and product descriptions belong in their content collections.
- Give dialogs colocated `help.md` guidance when useful. Put state-dependent
  help in `help-dynamic.ts`, returning plain text or an empty string.
  Keep dynamic templates in `text.json`.
- Use supported text imports and ensure runtime help assets survive builds.
  Do not refer to another repository's asset-copy scripts or dialog APIs.

## State and components

- Preserve MVC: state owns data, controllers interpret events, views render.
- Prefer controller-bound event methods to inline event lambdas.
- Pass controllers or cohesive state units instead of large prop clusters.
- Use React hooks for small, local state. Keep shared state and persistence
  in their owning state/controller units.
- Keep components short and split dedicated subcomponents.
- Keep static presentation in Astro. Add React islands only for behavior
  that benefits from React; do not hydrate editorial pages unnecessarily.
- Reuse existing dependencies and patterns before introducing new systems.

## Forms and commits

- Page edit forms persist changes as they are made. Creation forms require
  an explicit commit action.
- Update drafts immediately. Debounce background saves in the owning
  controller, support explicit flush, and leave inputs enabled during saves.
- Cancel scheduled work when its owner is disposed or its record changes.
- Separate confirmed records from pending changes. Keep new user intent
  pending until its own write succeeds; older responses must not erase it.
- Preserve pending edits across navigation. Flush before leaving or provide
  durable draft recovery when the write cannot complete.
- Modals and popovers are staged editors by default. Inner controls change
  drafts; only an explicit commit persists them. Cancel, close, backdrop
  dismissal, Escape, or switching popovers discards staged changes.
- Document exceptions at the component boundary. Keystatic's supplied
  authoring interface uses its native explicit Save workflow. Campaign-card
  generation is a creation action; the ChatBucks counter is browser-local
  interaction state, not a remote record editor.

## Async work and ownership

- Capture the current record or operation scope before starting async work.
- Check ownership before queued writes and after every async boundary,
  including error handling, navigation, state updates, and follow-up writes.
- Invalidation is permanent for captured work. Leaving and returning to the
  same record does not revive an earlier operation.
- Retain local input identity checks for reusable controllers.
- Cancel subscriptions and scheduled work on disposal. Unsubscribing alone
  cannot prevent side effects inside an already-running Promise.
- Serialize writes where order matters. Do not imply that client cancellation
  reverses a request already dispatched to a server.

## API failures

- Report failures once at the transport boundary with bounded, relevant
  context: operation, record identity, URL, method, status, and request ID
  when available.
- Suppress intentional cancellation and obsolete failures.
- Never include credentials, payment details, or unnecessary personal data
  in events or diagnostics. Do not retain submitted form data by default.
- Keep error handling with the controller owning the operation and scope.
- Preserve machine-readable status codes. Never infer authorization from
  error-message strings.
- Keep validation, conflicts, and connection failures with their owner;
  do not blindly reload drafts or retry writes with uncertain outcomes.
- Diagnostic failures must not recursively trigger user-facing API errors.
- Do not add event buses, logging endpoints, or server infrastructure until
  the application's actual behavior requires them.

## Tests and verification

- Prefer Vitest when unit or integration tests are warranted.
- Put end-to-end tests under `tests/e2e`.
- Test public HTTP interfaces instead of embedded framework modules.
- Choose checks that establish behavior; avoid tests mirroring implementation.
- Run the relevant type checks and production build after application changes.
- Visually inspect executed UI when layout or interaction changes. Check
  responsive layouts, keyboard access, and affected interaction states.
- Fix flaws found during verification before reporting completion.
- Tests cannot override failed behavior or visual validation.

## Style

- Wrap code to 80 characters.
- Split long files by responsibility.
- Keep documentation in Markdown.
- Keep object properties ordered alphabetically, except where ordering has
  functional meaning or a third-party contract requires a specific order.
- Use one named input object for functions with more than three arguments.
- Follow [Preferred Components](PREFERRED_COMPONENTS.md) for UI decisions.

## Repository boundaries

The source standards' story scopes, graph models, database persistence
contract, shared theme packages, image services, worker queues, socket
adapters, and diagnostic endpoints belong to non-linear. Their reusable
principles are expressed above; their implementations are not dependencies
of this site. Do not introduce them merely to imitate that repository.
