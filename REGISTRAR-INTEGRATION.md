# Domain registrar integration — Registry.co.tz

## Selected provider and current status

PrimeMatrix is configured around **Registry.co.tz** for Tanzanian `.tz` namespace registration. It offers a reseller accreditation process and API access for automated `.TZ` registrations, renewals, transfers, and updates. API/portal credentials are issued after its reseller agreement is completed. The project does **not** yet have credentials, API documentation, or an activated reseller account, so live registration cannot be safely enabled yet. Do not represent the simulated catalogue or demo search as a real availability check.

Registry.co.tz says to contact **accreditation@registry.co.tz** to start reseller accreditation. Confirm the API reference, sandbox/production base URLs, supported operations and `.tz` eligibility/policies with them before implementing a provider adapter. Their public site describes `.TZ` services; this selection alone does not provide a wholesale API for `.com`, `.net`, `.org`, `.africa`, etc. Add an additional registrar provider for those TLDs if the business needs them.

## Security boundary

The browser must call PrimeMatrix's Laravel API only. Registrar credentials, API signing, wholesale price data, customer data, and payment-provider secrets belong on the server, in a secret manager or deployment environment. Never add them to Vite `VITE_*` variables, source code, a committed `.env`, or browser requests.

## Frontend API contract

The React client in `src/api.js` calls these same-origin endpoints. Implement them in Laravel and validate all input server-side:

- `POST /api/domains/search` `{ name }` → `{ results: [{ domain, available, price, currency, premium? }] }`. Return only registrar-verified availability and a timestamp/source; do not cache availability beyond provider guidance. Fail closed on provider errors.
- `GET /api/pricing/domains` → `{ extensions: [{ extension, register, renew, transfer, currency, min_years, max_years }] }`. Serve database/admin-configured retail prices, not UI constants.
- `POST /api/orders/domains` → validate availability again and create a pending order. Never register before verified payment; never mark payment successful from the browser.
- Sanctum auth endpoints: `POST /api/login`, `/api/register`, `/api/forgot-password`, `/api/reset-password`; CSRF cookie/session setup and cookie-based auth should follow Laravel Sanctum SPA guidance.
- `GET /api/customer/dashboard` and `GET /api/admin/dashboard` require corresponding authenticated/authorized access.

The frontend fails with a clear “live search unavailable” state when demo mode is off and the API is not reachable. Development defaults to explicitly labeled demo data. Production demo data is off unless an operator deliberately sets `VITE_DEMO_MODE=true`.

## Provider onboarding checklist

1. Apply for reseller accreditation with Registry.co.tz and execute its agreement.
2. Request current API docs, staging/sandbox access, credentials, allowed TLDs, pricing/currency/credit terms, registration periods, eligibility rules, rate limits, webhooks, and error/retry semantics.
3. Store credentials server-side in Laravel deployment secrets. Keep production and sandbox credentials separate.
4. Implement a Laravel `Registrar` interface and a `RegistryCoTzRegistrar` adapter using only the provider's supplied documentation. Add a separate international-TLD registrar adapter if needed. Do not guess Registry's endpoint paths or request signing.
5. Add admin-managed wholesale/retail prices; preserve a price snapshot on each order and invoice.
6. Implement registrar idempotency, order-state reconciliation, audit logging, and safe retries before production. A timeout after a register request must be reconciled with the provider before retrying.
7. Add a payment adapter (e.g. Selcom/mobile money) with signed server-to-server callback verification. Registration is triggered only after a verified successful payment; a browser redirect is not proof of payment.
8. Test search, registration, renewals, transfers, cancellation/refund edge cases in provider sandbox; then obtain production approval and test a controlled low-risk transaction.

## Items still needed to go live

- Reseller approval and Registry.co.tz's current API docs/sandbox credentials.
- Laravel backend and MySQL database deployment (this repository currently contains the React/Vite frontend only).
- Selcom or another chosen payment account, integration docs, callback URL, and server-held secrets.
- Registrar choice for international extensions if those are to be sold.
