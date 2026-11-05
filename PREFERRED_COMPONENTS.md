# Preferred Components

Adapted from non-linear's component guidance. Use this repository's existing
components and dependencies before creating controls or workflows.

## Framework boundaries

- Prefer semantic HTML in Astro for static pages, navigation, and forms.
- Use React for interactive islands and integrations that require it.
- Keystatic owns its authoring UI; configure it through supported APIs.
- Do not introduce Chakra, non-linear theme packages, or another UI system
  solely because the source standards used them.
- When a React component library is selected, reuse its accessible controls
  consistently rather than combining competing component systems.
- Import concrete modules through supported package subpaths. Avoid barrels.

## Forms and dialogs

- Reuse a shared control when its contract fits. Prefer native controls
  until repeated behavior justifies a wrapper.
- Keep controlled values and element identity stable while typing.
- Background persistence leaves fields enabled. Disable controls only when
  an action is unavailable or requires exclusive access.
- Field components own labels, messages, identity, sizing, and accessibility.
  Configure values, options, and events on their child controls.
- Keep field sizing consistent. Stack textarea labels above their controls.
- Give every input an accessible label, including visually unlabelled ones.
- Associate guidance and errors with inputs using `aria-describedby`.
  Keep guidance separate from validation errors and left-align both.
- Let informational text wrap. Do not truncate essential instructions.
- Preserve native radio grouping and checkbox behavior. Clickable labels
  must not contain unrelated interactive controls.
- Use labelled fieldsets for related controls and consistent row spacing.
- Dialogs stage edits; explicit Save commits. Follow the commit contract in
  [Code Standards](CODE_STANDARDS.md).
- Choose the smallest navigation structure that represents the content.

## Headings and typography

- Use semantic headings with an explicit, coherent hierarchy.
- Give each page one primary heading. Dialog and popover titles identify
  their own surfaces without changing the page hierarchy.
- Reuse established type styles and design tokens. Keep font variations few.
- Preserve the site's campaign typography and terminal accents consistently.

## Buttons and icons

- Use links for navigation and buttons for actions.
- Reuse shared action patterns before rebuilding icon-and-label layouts.
- Keep icon references in a canonical catalog when an icon set is needed.
- Decorative icons are hidden from assistive technology. Icon-only controls
  require accessible names.
- Place icons consistently on the outside of action groups: trailing for
  positive or right-side actions, leading for left-side actions.
- Distinguish opening a creation flow from committing a new record through
  clear labels. Do not import another application's icon color semantics.
- Preserve visible keyboard focus and sensible touch targets.

## Images and lists

- Use descriptive alternative text for meaningful images; decorative images
  have empty alternative text.
- Supply image dimensions to avoid layout shifts. Lazy-load offscreen art.
- Reuse existing asset and content-editor workflows. Do not create a custom
  upload service for ordinary author-managed images.
- If uploads become an application feature, share file selection, drop,
  keyboard access, and same-file reselection behavior in one owning control.
- Use semantic lists for ordinary lists. Create custom rows for rich content
  when their structure warrants it.

## Notifications

- Prefer feedback beside the affected control over global notifications.
- Announce meaningful asynchronous results with appropriate live regions.
- Keep notifications brief and deduplicate repeated failures.
- Do not show alerts for defaults, assumed conditions, or normal signed-out
  sessions. Connection retries must be bounded before notifying.
- Add a shared notification service only when multiple features need one.

## Extension rule

1. Search this repository's existing components and dependencies.
2. Reuse an existing component when its contract fits.
3. Extend shared components for generally useful capabilities.
4. Keep domain-specific behavior with its owning feature.
5. Introduce packages or abstractions only when actual reuse warrants them.
