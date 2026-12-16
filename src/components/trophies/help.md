# Claude trophies

Each tier purchases a downloadable trophy portrait. Buy buttons open the
tier's Stripe Payment Link in a new tab; the digital and physical links
live in `catalog.json`. There is no payment backend. Prices shown here
must be kept equal to the prices on those links.

The portrait page is `/trophy/?tier=gold`, plus `&physical=1` for orders
with a physical trophy. It is unlocked on trust: payment is not verified.
Without a tier, the page asks which trophy was bought.

The form uses a buyer's name, achievement, and webcam photo or uploaded
JPG, PNG, or WebP. Photos and drafts stay in browser local storage.
Download exports a 1600 by 1100 PNG with the buyer beside Claude.
Camera access starts only when the buyer presses Use webcam. Capture,
cancel, navigation, and disposal stop camera tracks. Clearing browser
storage removes the local portrait draft; the page then reopens a
blank form. There is no server image upload.

The optional $20 physical trophy matches the selected tier. US shipping
and applicable tax are included. Stripe collects its US shipping address;
fulfillment is manual from the Stripe Dashboard. No delivery time,
material, dimensions, or automatic supplier integration is promised.

## Product photos

Each tier has a full 1536 by 1024 generated artwork master under
`src/assets/trophies/`. The photos depict that trophy beside Claude in
the imperial academy. Product cards link to dedicated sales pages at
`/imperial-trophies/bronze/`, `/silver/`, `/gold/`, and `/diamond/`.

`TrophyPhoto.astro` renders the complete composition without cropping.
A matching 48 by 32 pixel image overlays exactly its lower half, using
nearest-neighbor browser rendering. The upper half stays sharp. Full
masters are retained; the pixelation is a presentation effect. Photos
illustrate the digital artwork, not physical manufacturing specifications.
