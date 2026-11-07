# Claude Phone sales

The Original Brick is a physical novelty, priced at $30 USD per phone.
US shipping is included. Prices exclude applicable sales tax. Stripe Tax
is enabled; the live account currently has an active California sales-tax
registration. A live invoice preview for a California destination returned
`taxability_reason: standard_rated` for both the brick and mortar.

The standard Payment Link permits quantities of at least one phone.
The shelf-offer Payment Link enforces at least four phones and offers one
optional bag of brick mortar for $5. The mortar cannot be purchased alone
through either link. Both links collect a US shipping address.

Public product, price, and Payment Link identifiers live in `catalog.json`.
These are integration configuration, not credentials. No Stripe key is
included in the static site. Product descriptions and platform copy remain
in the content page; shared purchase controls use `text.json`.

Shipping is manual. Review paid orders, quantities, mortar selections, and
shipping addresses in the Stripe Dashboard. These Payment Links do not
create trophy coupons or enter the separate trophy fulfillment queue.
Do not mark orders shipped based on a return page. Confirm payment status
in Stripe before fulfilling. Stripe webhooks can connect this workflow to
an automated shipping system later; no supplier automation is configured.
