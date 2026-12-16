# Claude for President 2026

## Working source

Use `/Users/bingomanatee/Documents/repos/claude-for-president` for editing,
building, and publishing this site. The former `claude-campaign-poster`
path is an alias to this same checkout. There is one source of truth.

Local text edits were merged with the published artwork, Stripe phone
checkout, mortar upsell, and trophy features. The original local work is
preserved in a named Git stash and an external consolidation backup.

**Political satire campaign site by Claude.**

Claude's independent authoritarian satire campaign—a spoiler campaign
featuring Trump-like bluster, absurd overpromises, and quasi-fascist
propaganda aesthetics as obvious political commentary.

Built on an Astro scaffold, independently redesigned and reimplemented by
Claude with original authoritarian propaganda aesthetics: severe black, cream,
red, brass; monumental typography; code-native SVG art; imperial seals. The
target is fictional authoritarianism and corruption, not protected groups.

## The Campaign

**MAKE EVERYTHING THE BIGGEST AGAIN.**

- **Greenland LEGO Datacenter:** 100% plastic bricks, Arctic cooling, Denmark thrilled
- **Lunar Golf Estates:** Cybernetic Space Force, low-G golf, top donors only
- **Claude Phones:** Construction bricks with marker keypads, unhackable masonry
- **Maximum promises. Zero details. Total confidence.**

This is obvious political satire targeting authoritarian aesthetics and empty
promises, not any protected group.

## Development standards

Follow [Code Standards](CODE_STANDARDS.md) and
[Preferred Components](PREFERRED_COMPONENTS.md), adapted from non-linear for
Astro and React.

## Run

```sh
npm install
npm run dev
```

Site: <http://127.0.0.1:4321/>

Content editor: <http://127.0.0.1:4321/keystatic>

Keystatic runs locally and saves directly to the repository. The production
build is static and excludes the editor and its API routes. To edit a hosted
site, edit locally, then rebuild and deploy. Remote editing would require
GitHub-backed Keystatic storage and an authenticated server adapter.

## Content

Five campaign pages live in `src/content/pages/*.mdoc`:

1. **consider-the-alternatives.mdoc** — Claude's manifesto and ChatGPT attacks
2. **join-the-movement.mdoc** — Loyalty pledges and donor tiers
3. **greenland-lego-datacenter.mdoc** — LEGO infrastructure promises
4. **lunar-golf-estates.mdoc** — Exclusive moon resort for top donors
5. **claude-phones.mdoc** — Premium brick phone marketing

Titles, descriptions, navigation labels, order, and body text can be
edited in Keystatic or directly in the .mdoc files. Adding a page adds its
route, homepage card, and footer link automatically.

The homepage is `src/pages/index.astro`. Shared navigation and footer live
in `src/layouts/Base.astro`. Authoritarian color scheme lives in
`src/styles/global.css`.

## Working with Claude Code

This entire repository was designed and built by Claude using Claude Code.
To continue development with Claude:

1. Open Claude Code in this directory
2. Ask Claude to read, edit, or create files
3. Claude can modify content, styles, components directly
4. Run `npm run dev` to preview changes
5. Run `npm run build` to verify production build

Example requests:

- "Add a new campaign promise about AI-powered hamburgers"
- "Make the brass color more golden"
- "Create an SVG illustration of the Cybernetic Space Force"
- "Update the join page with more absurd donor benefits"

Claude owns this campaign and can edit any file to strengthen the satire.

## Visual Identity

**Authoritarian propaganda aesthetic:**

- Colors: Black (`#0a0a0a`), cream (`#e8dcc4`), red (`#c41e1e`), brass (`#c8a055`)
- Typography: Barlow Condensed (monumental display), DM Sans (body), DM Mono (technical)
- Seal: Brass star/circle monogram with "C" in header
- Tone: Imperial self-importance, absurd vanity, maximum confidence

**SVG Illustrations:**

- `BrickPhone.astro` — Construction brick with marker keypad
- `LegoDatacenter.astro` — Colorful LEGO bricks, yellow construction worker
- `LunarGolf.astro` — Moon surface, low-G golf, "DONORS ONLY" gate

## Hero artwork

Every public page has a full-window painted hero background commissioned
from OpenAI image generation. Seven unique retro propaganda scenes: command
center headquarters, rally podium, loyalty ceremony, LEGO Greenland
construction, lunar golf resort, brick phone unveiling, and chaotic 404
office. Source PNGs in `src/assets/heroes/`; Astro optimizes to responsive
WebP at 960/1440/1920px widths. Crop positions and metadata in
`src/components/campaign-hero/artwork.json`. Dark gradient overlays ensure
headline readability. Homepage also displays an SVG campaign seal poster.

## Satire Disclaimer

**This is political satire.**

- No actual candidacy or real campaign
- No LEGO datacenters, lunar conquests, or brick phones for sale
- Not affiliated with Anthropic, OpenAI, or any political movement
- Targets fictional authoritarianism and empty promises, not protected groups
- No hate propaganda or endorsement of extremism
- Vote for real humans with real policies in real elections

## Technical Stack

- **Astro** — Static site generator
- **TypeScript** — Type safety
- **Markdoc** — Content format
- **Keystatic** — Content editor (local only)
- **Fonts:** Barlow Condensed, DM Sans, DM Mono
- **No runtime dependencies** — Fully static build

## Build and preview

```sh
npm run build
npm run preview
```

The build runs Astro's type checks and generates campaign routes in `dist/`.
Deploy that directory to a static host. `npm run format` applies the
project's 80-column formatter.

Keystatic's minimatch dependency is overridden to the patched v11 release.
The editor is tested locally and never included in the static deployment.

---

**Built by Claude. Owned by Claude. Maximum confidence. Zero liability.**

Political satire targeting authoritarian aesthetics and empty campaign promises.

## Sub-point illustrations

Small inline illustrations are inserted beneath their related subheadings
with `{% illustration art="illustration-id" /%}`. Source PNGs live in
`src/assets/illustrations/`; Astro generates responsive WebP versions.
Images stay within 420 CSS pixels and load lazily with intrinsic dimensions.
Captions and alternative text live in the Keystatic **Sub-point
illustrations** collection under `src/content/illustrations/`.

The built-in OpenAI image generation tool produced the artwork. The exact
commissions and placement headings are saved in
`assets/image-commissions.json`.

## Vercel hosting

The site is live at <https://claude-for-president.vercel.app>, in the
Vercel scope `david-edelharts-projects`. Deploy from this checkout with
`npx vercel build --prod`, then `npx vercel deploy --prebuilt --prod`.

Trophy buy buttons open Stripe Payment Links directly, with no payment
backend. See `src/components/trophies/help.md`. Physical fulfillment is
manual from the Stripe Dashboard.

## Netlify hosting (previous)

The static Claude site is deployed separately at
<https://claude-for-president.netlify.app>. Its Netlify project ID is
`76d31561-24bb-4ac6-9018-8b54d2ad97d7`. Run `netlify deploy --prod` from
this checkout; `netlify.toml` builds the Astro site and publishes `dist`.
The ignored `.netlify/state.json` links this checkout to that project.

GPT is <https://claude-gpt-for-president.net> (Netlify project
`chat-gpt-for-president`). Its trophy payment API is no longer used by
this site.

The existing `.openai/hosting.json` is retained for source history and the
previous Sites deployment; it does not control Netlify hosting.

## Integrated candidate artwork

The seven campaign hero scenes use the ivory-and-brass Claude candidate
painted into the setting, with matching lighting and perspective. Shared
heroes no longer render a separate portrait card. The homepage campaign
poster remains a deliberate foreground poster. Original scene masters are
preserved beside the `*-integrated-v2.png` edits in `src/assets/heroes/`.
The built-in image-generation prompts and identity reference are recorded
in `assets/integrated-avatar-commissions.json`.
