# Folio

An independent art-print storefront built for CodeAlpha Full Stack Development, Task 1.

![Folio storefront](docs/desktop.png)

## Try the store

Use Node.js 22.16 or newer with npm. The local database initializes on first start. Node versions that label SQLite experimental may print a warning.

```sh
npm ci
npm start
```

Open [Folio on port 4311](http://127.0.0.1:4311). No cloud service, payment credentials or environment file is needed. For local review use fictional delivery details and a unique password.

1. Browse the spotlight or search the twenty original prints. Tap a heart to save a favorite.
2. Open Wild Olive, choose A3 and put two copies in your bag. The subtotal should be $96.
3. Check out, register with a sample email, then enter a fictional delivery address.
4. Place the order. Open **My orders**, sign out and sign back in to check that it persists.

Checkout records an order in USD with payment due on delivery. The studio reviews delivery details and handles printing, dispatch and collection manually. Online card processing, automatic email and carrier integrations are outside this build. Customers can cancel a received order before preparation starts. The bag and favorites belong to the current browser profile and are shared across sign-ins on that device. Order history is private to each account.

[Catalog](docs/catalog.png) · [Product details](docs/detail.png) · [Checkout](docs/checkout.png) · [Order history](docs/orders.png) · [Mobile](docs/mobile.png)

## Product and visual direction

Folio is for someone choosing artwork by color, subject and available wall space. The first screen puts a single print beside its story. The catalog then shows the full, uncropped composition. Size, dimensions and final price appear together to reduce guesswork. Warm paper tones, a vermilion star and Fraunces display type contrast with the practical DM Sans labels. All twenty SVG illustrations are generated locally with deterministic shapes in `prints.mjs`. Run `node prints.mjs` to rebuild them.

## Architecture

- Semantic HTML, CSS and browser JavaScript modules in `public/`. Hash links such as `#print/1` open a specific product. The browser stores favorite IDs and bag quantities locally.
- Express serves the static files, bundled Lucide icons, Fontsource fonts and same-origin JSON API. `core.js` handles request limits, validation, accounts, salted scrypt hashes and seven-day HTTP-only sessions.
- `server.js` initializes SQLite and seeds the catalog. Each order references a user and owns line items that snapshot the print, size, price and quantity. The server verifies sizes, computes prices and writes the order and lines in one transaction. A per-account request ID prevents a retry from duplicating an order.
- The local file `folio.sqlite` and its journal are excluded from Git. Stop the server before copying the database for backup.

| Route | Purpose |
| --- | --- |
| GET /api/products | Catalog with A4 base prices |
| GET /api/me | Current account or null |
| POST /api/register, /api/login, /api/logout | Account and session lifecycle |
| POST /api/orders | Authenticated checkout with recipient, address, city, region, country, optional postal, requestId and items |
| POST /api/orders/:id/cancel | Cancel an owned order with status Received |
| GET /api/orders | Signed-in shopper's history |

POST requests use JSON and the `X-Requested-With: folio` header.

## Order management

Run the following commands in a private terminal on the same machine as the database. Replace 12 with the actual order number. The show command displays customer details, so keep its output private.

~~~sh
node orders.js list
node orders.js show 12
node orders.js set 12 Preparing
node orders.js set 12 Dispatched
node orders.js set 12 Delivered
~~~

The list shows up to 100 recent orders. An operator can cancel a received or preparing order by setting its status to **Cancelled**. A dispatched order can become **Delivered** or **Returned**. Only mark it delivered after payment and handover. Older records created before this workflow are archived. Refresh My orders to see the latest status.

## Verification and deployment

`npm test` starts an isolated in-memory instance. It checks sign-in, duplicate accounts, invalid quantities, server pricing, repeat checkout, cross-account isolation and persistence across sessions.

### Hosting configuration

The app listens on 127.0.0.1 by default. Use Node 24 LTS. The local startup command is npm start. The health endpoint is GET /healthz.

For a future [Render web service](https://render.com/docs/web-services), use npm ci as the build command, npm start as the start command and /healthz as the health path. Mount a [persistent disk](https://render.com/docs/disks) at /var/data before taking public traffic. Only files on the disk persist across redeployments. A free instance cannot preserve this SQLite database. Run one instance.

| Variable | Hosted value |
| --- | --- |
| NODE_ENV | production |
| HOST | 0.0.0.0 |
| PORT | Assigned by host |
| DB_PATH | /var/data/folio.sqlite |
| PUBLIC_ORIGIN | The exact HTTPS origin without a path. On Render the app defaults to RENDER_EXTERNAL_URL. |
| TRUST_PROXY | 1 only if the app is behind a single trusted proxy that sets forwarding headers. Otherwise leave unset. |

Use HTTPS and start with a fresh database. Keep database files, customer or team data and credentials out of version control. Back up SQLite using a consistent database backup. Enable public registration only when you are ready to handle account data. Production mode requires an HTTPS origin and sets Secure, HttpOnly, SameSite=Strict session cookies. Configure ingress limits before opening the service to the public.

Before accepting customers, confirm the delivery area, currency, pricing and fulfillment policy with the operator. The server never takes payment card details.

### Assets

All artwork is supplied with this repository. The local Lucide SVG sprite includes its license. Rebuild it with node icons.mjs after updating the icon list. Fonts are served locally from Fontsource.
