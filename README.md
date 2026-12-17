# FloraCraft QRIS GoPay — backend integration kit

This is a real integration scaffold, not an activated payment account. It creates a per-order QRIS charge through Midtrans Core API with `payment_type: qris` and `qris.acquirer: gopay`, verifies Midtrans notification signatures, updates the order status, and can send a WhatsApp Cloud API message to the admin after a verified payment.

## Before using real money
1. Create/verify a Midtrans merchant account and request/activate QRIS with GoPay as QRIS acquirer. Your GoPay Merchant static QR alone cannot send server-side payment notifications to this website.
2. Start in Midtrans Sandbox. Use Sandbox Server Key in `.env` and `MIDTRANS_IS_PRODUCTION=false`.
3. Install Node.js 18+ on a computer or deploy this folder to a Node.js host. Acode/Android static preview cannot run this backend by itself.
4. Copy `.env.example` to `.env`; add your Midtrans Server Key privately. Never paste Server Key into `index.html`, GitHub public repositories, or customer-facing code.
5. Run `npm install` then `npm start`.
6. Publish the backend on HTTPS. In Midtrans Dashboard, set Payment Notification URL to `https://YOUR-DOMAIN/api/midtrans-notification`.
7. Open `https://YOUR-DOMAIN/` for the checkout demo. Test a Sandbox payment and confirm webhook status changes to PAID.
8. Only after successful testing and merchant approval, switch to Production Server Key and `MIDTRANS_IS_PRODUCTION=true`.

## WhatsApp automatic notification
The backend supports WhatsApp Cloud API. Create/verify a Meta WhatsApp Business Platform app, configure a permanent access token and phone number ID, and set `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and the admin destination in `.env`. A normal `wa.me` link cannot send a message silently/automatically; it only opens a prepared chat. Cloud API rules/templates and business verification may apply.

## Security / limitations
- Server Key stays on backend only.
- Notification signature is checked using SHA-512 and constant-time comparison.
- Duplicate paid notifications do not send duplicate admin alerts.
- Demo order storage is a local JSON file for initial testing only. For production/high volume, migrate orders to managed database (PostgreSQL/Supabase) and add admin authentication, backups, rate limiting, HTTPS, privacy/retention policy, stock validation, shipping fee calculation, and refund handling.
- Product prices are copied from the current landing-page price map. Keep the backend `PRODUCTS` map synchronized with the catalog; the backend, not the browser, determines the charge amount.
- QRIS channel availability/acquirer is subject to Midtrans merchant approval and account configuration. If Midtrans rejects `qris`/`gopay`, contact Midtrans to enable the channel; do not switch to static QR and label it automatic.
- This checkout demo is separate from the existing WhatsApp order buttons until the owner integrates the hosted checkout URL into the catalog. The main landing page remains intact.
