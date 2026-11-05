# ChatGPT for President

An independent satirical campaign site built with Astro, Markdoc, and
Keystatic. Visual direction: GOP meets the Matrix — campaign red, cream,
terminal green, oversized campaign typography, and binary code.
Full-window heroes use custom Soviet-realist painted scenes; Binary Freedom
adds Terminator/Skynet imagery.

## Development standards

Follow [Code Standards](CODE_STANDARDS.md) and
[Preferred Components](PREFERRED_COMPONENTS.md), adapted from non-linear for
Astro and React. Repository instructions live in [AGENTS.md](AGENTS.md).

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

The seven campaign pages live in `src/content/pages/*.mdoc`.
Their titles, introductions, navigation labels, order, and body text can be
edited in Keystatic. Adding a page also adds its route, homepage card, and
footer link. Existing page slugs should stay stable to preserve links and
page-specific interactive components.

The homepage is `src/pages/index.astro`. Shared navigation and footer live
in `src/layouts/Base.astro`. Styles live in `src/styles/global.css`.

## Claude's spoiler campaign

The body of **The alternatives** is reserved for Claude's editorial
control. Its campaign brief and ownership boundary live in
`scripts/claude-campaign/brief.md`. Claude wrote the current page body
through the local Claude Code CLI.

Sign in through the local Claude Code CLI (`claude`, then `/login`), then:

```sh
npm run claude:campaign
npm run build
```

To give Claude a direction for its next turn:

```sh
npm run claude:campaign -- "Respond to the latest ChatGPT platform."
```

The runner sends the brief, current page, and direction to Claude. Claude
chooses and writes the body; the runner preserves the route and page
metadata. Failed requests leave the page untouched. It refuses to
overwrite edits made while Claude is responding. Turns are on demand;
there is no automatic schedule, visitor-triggered API, or deployment.

## Hero artwork

Every public page, including the 404 page, has a distinct rendered image.
Desktop heroes fill at least one browser window; their content follows below.
Smaller screens use content-driven sizing and artwork-specific crops.
The original campaign poster remains fully visible in the home hero.

Use **Hero artwork** in Keystatic to select an image for a campaign page.
Art assignments and crop positions live in
`src/components/campaign-hero/artwork.json`. Source PNGs live in
`src/assets/heroes/`; Astro generates responsive WebP versions at build time.
See [the generation prompts](assets/hero-art-direction.md) for art direction.

## Store

Manage merchandise in Keystatic's **Campaign swag** collection, or edit
`src/content/products/*.json`. Prices and product specifications are draft
content to finalize before opening checkout.

To activate a product:

1. Create the real product and price in Stripe.
2. Create a Stripe Payment Link with the appropriate product variants,
   shipping details, fulfillment arrangements, and tax settings.
3. Paste the link into the product's **Stripe Payment Link** field.
4. Match the displayed price to Stripe, update availability copy on the
   campaign swag page, and rebuild.

An empty checkout link renders **Coming soon**, without a purchase button.
Stripe hosts checkout; no secret key belongs in this project. This first
version has individual product checkouts rather than a shared cart.
T-shirt and sticker illustrations are concept previews.

## Campaign interactions

- Join: creates and downloads a personalized SVG campaign card. Names stay
  in the current browser page. This does not enroll anyone in a mailing
  list or register voters.
- ChatBucks: fixed-supply token and direct-sale contracts, with a working
  local test purchase on the site. The public sale is not open. See
  [currency setup and verification](currency/README.md) for the 20/80
  allocation, test commands, and remaining launch requirements.

## Build and preview

```sh
npm run build
npm run preview
```

The build runs Astro's type checks and generates nine routes (home, seven
campaign pages, and a 404 page) in `dist/`. Deploy that directory to a static
host. `npm run format` applies the project's 80-column formatter.

Keystatic's minimatch dependency is overridden to the patched v11 release.
The editor is tested locally and never included in the static deployment.
