# Claude trophies

Each tier purchases a downloadable trophy portrait and a private coupon
for `/trophy/`. After Stripe confirms payment, the return page provides
the coupon and the personalization form. The coupon can be downloaded
and reopened; redemption is idempotent. Keep its code private.

The form uses a buyer's name, achievement, and webcam photo or uploaded
JPG, PNG, or WebP. Photos and drafts stay in browser local storage.
Download exports a 1600 by 1100 PNG with the buyer beside Claude.
Camera access starts only when the buyer presses Use webcam. Capture,
cancel, navigation, and disposal stop camera tracks. Clearing browser
storage removes the local portrait draft; the coupon still reopens a
blank form. There is no server image upload.

The optional $20 physical trophy matches the selected tier. US shipping
and applicable tax are included. Stripe collects its US shipping address;
fulfillment is manual in the shared Netlify order queue. No delivery time,
material, dimensions, or automatic supplier integration is promised.

The static Site calls the separate `/api/trophies/*` Netlify API.
Production always uses the configured Netlify host. Development can set
`PUBLIC_TROPHY_API_BASE` in ignored `.env.development.local` to use an
isolated sandbox backend. Both copies of catalog.json must agree; the
shop refuses purchases if the server's prices differ.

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
