# Folio

[![Watch Folio from print selection to checkout (0:35)](docs/walkthrough-cover.png)](https://cdn.jsdelivr.net/gh/WebDesigner019/CodeAlpha_Folio@7a210c8/docs/walkthrough.mp4)

**[▶ Watch the walkthrough · 0:35](https://cdn.jsdelivr.net/gh/WebDesigner019/CodeAlpha_Folio@7a210c8/docs/walkthrough.mp4)** &nbsp; · &nbsp; [MP4 in this repository](docs/walkthrough.mp4) &nbsp; · &nbsp; [Desktop screenshot](docs/desktop.png)

Folio is an online shop for 20 original art prints. Shoppers can compare paper sizes and prices side by side, save favorites, and place a pay-on-delivery order. The studio manages preparation, dispatch, and returns from a separate command-line tool.

[Collection](docs/catalog.png) · [Print sizes](docs/detail.png) · [Checkout](docs/checkout.png) · [Order history](docs/orders.png) · [Mobile storefront](docs/mobile.png) · [Mobile checkout](docs/mobile-checkout.png)

## How checkout works

A customer orders two A3 copies of *Riviera*. The catalog price is $38 per print, and the A3 size adds $14. The correct total is **2 × ($38 + $14) = $104**.

The [checkout integration test](test.js) sends a price of zero for those prints, then repeats the request. It checks that the total is $104 both times and that the customer has exactly one order.

Three decisions in the [order handler](server.js) make that possible.

1. **The server calculates the price.** It checks the product ID, size, and quantity, reads the base price from SQLite, and applies the size adjustment. It rejects repeated product-size pairs and quantities outside 1–10.
2. **Each checkout has a request ID.** An account and request ID uniquely identify an order. If the browser retries with that same ID, the server returns the original order number and total. A new ID represents a new purchase.
3. **The order and its items commit together.** Each line stores the print name, size, unit price, and quantity at purchase time. A later catalog price change leaves existing receipts intact.

## Technology and architecture

| Layer | Implementation | Responsibility |
| --- | --- | --- |
| Storefront | HTML, CSS, JavaScript ES modules | [Product links, search, category filters, zoom, size selection, and checkout](public/shop.js) |
| Browser storage | localStorage | Keeps the bag and favorites on the current browser profile across visits |
| HTTP API | Node.js, Express 5 | [Catalog, order placement, account-scoped history, and cancellation](server.js) |
| Persistence | SQLite via node:sqlite | Products, accounts, sessions, orders, and order lines with foreign keys and transactions |
| Identity | Node crypto and HTTP-only cookies | [Salted scrypt password hashes, session token digests, and request validation](core.js) |
| Artwork and type | SVG, Lucide, Fraunces, DM Sans | [Reproducible illustrations](prints.mjs), a [local icon sprite](icons.mjs), and locally served fonts |
| Verification | node:test, node:assert, fetch | [HTTP integration tests](test.js) against an isolated in-memory database |

The bag and favorites belong to the browser profile, so people sharing a device share those selections. Order history belongs to the signed-in account. The cancellation query checks both the owner and the current order status.

## Order lifecycle

| Status | What happens next |
| --- | --- |
| Received | The studio can begin preparation. The customer or studio can cancel. |
| Preparing | The studio can dispatch or cancel the order. |
| Dispatched | The studio records delivery or a return. |
| Delivered, Returned, Cancelled | The order is closed. |

Prices are in US dollars and include shipping. The studio handles fulfillment and collects payment on delivery. Folio does not collect card details or arrange a carrier pickup.

## Run locally

Use Node.js 22.16 or later and npm. The repository pins Node 24. SQLite initializes and seeds the catalog on first start.

```sh
npm ci
npm test
npm start
```

Open [Folio](http://127.0.0.1:4311). The default database is `folio.sqlite`. Set `DB_PATH` to choose another file and `PORT` to change the port. Keep the database and its journal files private.

<details>
<summary>API and studio operations</summary>

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/products` | Catalog with A4 base prices |
| GET | `/api/me` | Current account |
| POST | `/api/register`, `/api/login`, `/api/logout` | Account and session management |
| GET, POST | `/api/orders` | Read order history or place an order |
| POST | `/api/orders/:id/cancel` | Cancel an owned order while it is Received |
| GET | `/healthz` | Check the database connection |

POST requests use JSON and the `X-Requested-With: folio` header. Checkout accepts a recipient, street address, city, region, country, optional postal code, request ID, and a list of product IDs, sizes, and quantities.

The [studio tool](orders.js) uses the same SQLite file as the store. Run it from the project directory with the same `DB_PATH`. The following example uses order 12. The `show` command displays delivery details and should only run in a private terminal.

```sh
node orders.js list
node orders.js show 12
node orders.js set 12 Preparing
node orders.js set 12 Dispatched
node orders.js set 12 Delivered
```

</details>

---

Built by [WebDesigner019](https://github.com/WebDesigner019) during the CodeAlpha Full Stack Development internship.
