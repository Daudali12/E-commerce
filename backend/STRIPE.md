# Stripe Checkout setup

Set these in `backend/.env` and restart the API:

```dotenv
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_endpoint_secret
STRIPE_CURRENCY=pkr
CLIENT_URL=http://localhost:3000
```

Use the actual frontend origin for CLIENT_URL. For the embedded card form, set NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in frontend/.env.local to the pk_test_ key from the same sandbox, then restart the frontend. Hosted redirect API clients do not need this frontend key. Keep secret keys on the backend only.

PKR charges the server's Rs. 2499 price per tee (249900 minor units). For USD, set STRIPE_CURRENCY=usd and STRIPE_USD_UNIT_AMOUNT to the intentional price per tee in US cents. There is no automatic currency conversion. The cart continues to show the PKR catalog estimate; Stripe shows the exact configured charge currency before payment.

For local webhooks with Stripe CLI:

```sh
stripe listen --forward-to localhost:5000/api/payments/webhook
```

Copy the printed signing secret to STRIPE_WEBHOOK_SECRET and restart the API. Register the HTTPS webhook endpoint in Stripe for deployment, subscribing to checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed and checkout.session.expired.

Test COD, a successful Stripe test checkout, cancellation, revisiting the success URL, and duplicate webhook delivery. Verification retrieves Stripe's session directly and can confirm a paid order even without a local webhook. Unpaid or failed verification never clears the cart. Production should keep webhooks enabled so orders update even if the customer never returns to the success page.

Run isolated backend checks (no database or real charges):

```sh
node --test src/controllers/payment.test.js
```
