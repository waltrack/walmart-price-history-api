<p align="center">
  <a href="https://www.waltrack.dev"><img src="images/banner.png" alt="Walmart Price History API by Waltrack" width="100%"></a>
</p>

# Walmart Price History API

[![Get API key](https://img.shields.io/badge/Waltrack-Get%20an%20API%20key-111827)](https://www.waltrack.dev/signup) [![API docs](https://img.shields.io/badge/Docs-API%20reference-0EA5E9)](https://www.waltrack.dev/docs) [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

The **Waltrack Walmart Price History API** returns every price Waltrack read for a Walmart item ID over a period, oldest first, with the lowest, highest and average of those prices.

- **Price History of Any Item ID** — Every price Waltrack read for an item ID on a marketplace over the period, whoever tracks it, oldest first, with the lowest, highest and average of those prices.
- **Price History of a Tracked Product** — The product's latest state and every price read of the period, oldest first.

Use it for price charts, "is this a good price?" features, deal scoring and market research.

| Endpoint | Request | Cost |
|---|---|---|
| [Price History of Any Item ID](#price-history-of-any-item-id) | `GET /history` | Free |
| [Price History of a Tracked Product](#price-history-of-a-tracked-product) | `GET /products/{id}` | No credit |

## Table of contents

- [How it works](#how-it-works)
- [Price History of Any Item ID](#price-history-of-any-item-id)
- [Price History of a Tracked Product](#price-history-of-a-tracked-product)
- [Code examples in other languages](#code-examples-in-other-languages)
- [Use cases](#use-cases)
- [Why Waltrack?](#why-waltrack)
- [FAQ](#faq)
- [Official SDKs](#official-sdks)
- [Related repositories](#related-repositories)
- [Support](#support)

## How it works

1. **[Create a Waltrack account](https://www.waltrack.dev/signup)** and copy your API key from [your account](https://www.waltrack.dev/app#api).
2. **Call `https://www.waltrack.dev/api/v1`** with the header `Authorization: Bearer YOUR_API_KEY`.
3. **Use the result** in your app, or let Waltrack email you when a price moves.

```bash
export WALTRACK_API_KEY="your-api-key"
pip install requests        # Python
# TypeScript: Node.js 18+ (native fetch), run with `npx tsx file.ts`
```

## Price History of Any Item ID

Every price Waltrack read for an item ID on a marketplace over the period, whoever tracks it, oldest first, with the lowest, highest and average of those prices. A price the store gave in another currency than the marketplace's isn't part of it. A history of more than 5000 points is thinned evenly, keeping its first and last point. No credit is used and nothing is read from Walmart, so an item ID nobody tracked yet has an empty history; limited to 600 reads per hour. The free plan reads the last 30 days: history_limited says when the period asked for was cut.

`GET https://www.waltrack.dev/api/v1/history` · **Free** · [API reference](https://www.waltrack.dev/docs)

### Request parameters

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `item_id` | query | string | ✅ | Walmart item ID (the number at the end of a walmart.com/ip/ link) |
| `marketplace` | query | string (`com`) | — | Always com (walmart.com) |
| `days` | query | integer | — | History period in days. The free plan reads the last 30: history_days says which period was returned. |

### Python example

```python
import os

import requests

API_KEY = os.environ["WALTRACK_API_KEY"]
HEADERS = {"Authorization": f"Bearer {API_KEY}"}

response = requests.get(
    "https://www.waltrack.dev/api/v1/history",
    headers=HEADERS,
    params={
        "item_id": "17835006350",
        "marketplace": "com",
        "days": "90",
    },
    timeout=120,
)
response.raise_for_status()

data = response.json()
print(data)
```

### TypeScript example

```typescript
type PriceHistoryOfAnyItemId = {
  item_id?: string;
  marketplace?: string;
  currency?: string;
  lowest_price?: number;
  highest_price?: number;
  average_price?: number;
  history_days?: number;
  history_limited?: boolean;
  history?: {
    price?: number;
    in_stock?: boolean;
    coupon?: string;
    seller?: string;
    checked_at?: string;
  }[];
};

const headers = { Authorization: `Bearer ${process.env.WALTRACK_API_KEY!}`, "Content-Type": "application/json" };

const params = new URLSearchParams({
  "item_id": "17835006350",
  "marketplace": "com",
  "days": "90",
});

const response = await fetch(`https://www.waltrack.dev/api/v1/history?${params}`, { headers });
if (!response.ok) throw new Error(`HTTP ${response.status}: ${await response.text()}`);

const data = (await response.json()) as PriceHistoryOfAnyItemId;
console.log(data);
```

### Output example

Example response from the API reference, abridged.

```json
{
  "item_id": "17835006350",
  "marketplace": "com",
  "currency": "USD",
  "lowest_price": 74.5,
  "highest_price": 99.99,
  "average_price": 84.83,
  "history_days": 90,
  "history_limited": false,
  "history": [
    {
      "price": 99.99,
      "in_stock": true,
      "coupon": null,
      "seller": "example",
      "checked_at": "2026-10-01T09:30:35.002Z"
    },
    {
      "price": 74.5,
      "in_stock": true,
      "coupon": null,
      "seller": "example",
      "checked_at": "2026-10-24T08:00:10.913Z"
    }
  ]
}
```

### Response fields

| Field | Type | Description |
|---|---|---|
| `item_id` | string | Walmart item ID (the number at the end of a walmart.com/ip/ link) |
| `marketplace` | string | Walmart store |
| `currency` | string | ISO 4217 code of the marketplace |
| `lowest_price` | number | Lowest price of the period |
| `highest_price` | number | Highest price of the period |
| `average_price` | number | Average of the period's prices |
| `history_days` | integer | Days the history covers |
| `history_limited` | boolean | true when the period asked for was cut to the free plan's 30 days |
| `history[]` | object[] |  |
| `history[].price` | number | null when there was no offer |
| `history[].in_stock` | boolean | Whether it was in stock |
| `history[].coupon` | string | Coupon shown, if any |
| `history[].seller` | string | Seller of the offer shown (Buy Box) |
| `history[].checked_at` | string | When Walmart was read |

## Price History of a Tracked Product

The product's latest state and every price read of the period, oldest first. The history covers every read of this item ID on this marketplace, including those made before you added it, so a product added today can come with months of prices; created_at says when you added it. A price the store gave in another currency than the marketplace's isn't part of it. A history of more than 5000 points is thinned evenly, keeping its first and last point. The free plan reads the last 30 days: history_limited says when the period asked for was cut.

`GET https://www.waltrack.dev/api/v1/products/{id}` · **No credit** · [API reference](https://www.waltrack.dev/docs)

### Request parameters

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | ✅ | product_id returned when the product was added |
| `days` | query | integer | — | History period in days. The free plan reads the last 30: history_days says which period was returned. |

### Python example

```python
import os

import requests

API_KEY = os.environ["WALTRACK_API_KEY"]
HEADERS = {"Authorization": f"Bearer {API_KEY}"}

response = requests.get(
    "https://www.waltrack.dev/api/v1/products/8f0b3c7e-2a4d-4e51-9c1a-6d2f1b9e7a30",
    headers=HEADERS,
    params={
        "days": "90",
    },
    timeout=120,
)
response.raise_for_status()

data = response.json()
print(data)
```

### TypeScript example

```typescript
type PriceHistoryOfATrackedProduct = {
  product_id?: string;
  item_id?: string;
  marketplace?: string;
  url?: string;
  title?: string;
  image?: string;
  brand?: string;
  currency?: string;
  price?: number;
  first_price?: number;
  lowest_price?: number;
  highest_price?: number;
  in_stock?: boolean;
  stock?: string;
  coupon?: string;
  seller?: string;
  best_sellers_rank?: string;
  target_price?: number;
  alert_on_drop?: boolean;
  alerts_paused?: boolean;
  interval_minutes?: number;
  status?: string;
  pause_reason?: string;
  last_error?: string;
  found_on?: string[];
  [key: string]: unknown;
};

const headers = { Authorization: `Bearer ${process.env.WALTRACK_API_KEY!}`, "Content-Type": "application/json" };

const params = new URLSearchParams({
  "days": "90",
});

const response = await fetch(`https://www.waltrack.dev/api/v1/products/8f0b3c7e-2a4d-4e51-9c1a-6d2f1b9e7a30?${params}`, { headers });
if (!response.ok) throw new Error(`HTTP ${response.status}: ${await response.text()}`);

const data = (await response.json()) as PriceHistoryOfATrackedProduct;
console.log(data);
```

### Output example

Example response from the API reference, abridged.

```json
{
  "product_id": "8f0b3c7e-2a4d-4e51-9c1a-6d2f1b9e7a30",
  "item_id": "17835006350",
  "marketplace": "com",
  "url": "https://www.walmart.com/ip/17835006350",
  "title": "Wireless Earbuds, Bluetooth 5.3, Noise Cancelling",
  "image": "https://i5.walmartimages.com/seo/AirPods-Pro-3.jpeg",
  "brand": "Example Audio",
  "currency": "USD",
  "price": 79.99,
  "first_price": 99.99,
  "lowest_price": 74.5,
  "highest_price": 99.99,
  "in_stock": true,
  "stock": "In stock",
  "coupon": null,
  "seller": "example",
  "best_sellers_rank": null,
  "target_price": 70,
  "alert_on_drop": true,
  "alerts_paused": false,
  "interval_minutes": 1440,
  "status": "active",
  "pause_reason": null,
  "last_error": null,
  "found_on": []
}
```

### Response fields

| Field | Type | Description |
|---|---|---|
| `product_id` | string | Id of this watchlist entry |
| `item_id` | string | Walmart item ID (the number at the end of a walmart.com/ip/ link) |
| `marketplace` | string | Walmart store |
| `url` | string | Product page on Walmart |
| `title` | string | null until the first check |
| `image` | string | Main product image |
| `brand` | string | Brand shown by Walmart |
| `currency` | string | ISO code, e.g. USD, EUR, JPY |
| `price` | number | Latest price; null when there is no offer |
| `first_price` | number | Price at the first check. It starts over, like lowest_price and highest_price, if the price's currency changes. A price the store converted to another currency  |
| `lowest_price` | number | Lowest price seen |
| `highest_price` | number | Highest price seen |
| `in_stock` | boolean | null until the first check |
| `stock` | string | Walmart's availability text |
| `coupon` | string | Always null: Walmart pages show no coupons |
| `seller` | string | Seller of the offer shown (Buy Box) |
| `best_sellers_rank` | string | Always null: Walmart has no Best Sellers Rank |
| `target_price` | number | Alert threshold |
| `alert_on_drop` | boolean | Email when the price drops or the product is back in stock (on the free plan, for the first 5 products with an alert) |
| `alerts_paused` | boolean | true when the product has an alert set (alert_on_drop or target_price) but no email goes: past the free plan's 5 products with an alert. A plan or a credit pack |
| `interval_minutes` | integer | Minutes between two checks |
| `status` | string | Paused products aren't checked |
| `pause_reason` | string | Who paused it: user (you, resumed with paused: false) or team (our team: only we resume it, write to us; paused: false answers paused_by_team). null while activ |
| `last_error` | string | Why the last check didn't go through, if it didn't |
| `found_on` | string[] | Always empty: there is no other marketplace to find it on |

## Code examples in other languages

Ready-to-run examples live in [`examples/`](examples); each reads your key from `WALTRACK_API_KEY`.

| Language | `item-history` | `tracked-history` |
|---|---|---|
| cURL (Bash) | [item_history.sh](examples/curl/item_history.sh) | [tracked_history.sh](examples/curl/tracked_history.sh) |
| PHP | [item_history.php](examples/php/item_history.php) | [tracked_history.php](examples/php/tracked_history.php) |
| C# | [ItemHistory.cs](examples/csharp/ItemHistory.cs) | [TrackedHistory.cs](examples/csharp/TrackedHistory.cs) |
| Go | [item_history.go](examples/go/item_history.go) | [tracked_history.go](examples/go/tracked_history.go) |
| Java | [ItemHistoryExample.java](examples/java/ItemHistoryExample.java) | [TrackedHistoryExample.java](examples/java/TrackedHistoryExample.java) |
| Ruby | [item_history.rb](examples/ruby/item_history.rb) | [tracked_history.rb](examples/ruby/tracked_history.rb) |
| Node.js | [item_history.mjs](examples/nodejs/item_history.mjs) | [tracked_history.mjs](examples/nodejs/tracked_history.mjs) |

## Use cases

- **Price charts** — Plot a product's price over time in your app.
- **Deal scoring** — Compare today's price with the lowest and average of the period.
- **Market research** — Study how Walmart prices move across products.

## Why Waltrack?

- **A watchlist that runs on its own** — each product is checked on schedule, from every 5 minutes to every 24 hours depending on the plan.
- **Price history for any item ID** — read every price Waltrack has seen, free and without tracking the product.
- **Alerts by email** — price drops, target prices and products back in stock.
- **Pay for what you check** — each price check costs 1 credit (about 30 credits a month for a product checked daily) and failed checks are refunded. Free for 50 products.
- **Use it your way** — the same API key works with the REST API, the MCP server and the Chrome extension.
- **Copy-paste examples** — Python and TypeScript in each README, 7 more languages in `examples/`.

## FAQ

### How do I authenticate?

[Create a Waltrack account](https://www.waltrack.dev/signup), copy your API key from [your account](https://www.waltrack.dev/app#api) and send it as `Authorization: Bearer YOUR_API_KEY` with every request to `https://www.waltrack.dev/api/v1`. Keys start with `wal_`.

### How much does it cost?

`GET /history`: Free, `GET /products/{id}`: No credit. Waltrack is free for 50 products; a product checked daily uses about 30 credits a month and failed checks are refunded. See [Waltrack pricing](https://www.waltrack.dev/pricing).

### Why is the history of my item ID empty?

`GET /history` reads nothing from Walmart, so an item ID nobody tracked yet has an empty history. Track it to start collecting prices.

### Is there a limit?

`GET /history` is free and limited to 600 reads per hour. A history of more than 5000 points is thinned evenly, keeping its first and last point.

### Which Walmart stores are supported?

walmart.com, with prices in US dollars. `marketplace` is always `com`.

### Where do I find the item ID?

It is the number at the end of a `walmart.com/ip/` link. You can also send the whole link, a `walmrt.us` short link, or find the item ID with `GET /search`.

### Which languages are supported?

Any language that can make an HTTP request. This README shows Python and TypeScript; the [`examples/`](examples) folder contains cURL, PHP, C#, Go, Java, Ruby and Node.js.

## Official SDKs

Use Waltrack from your own language with a typed client:

| SDK | Package | Install |
| --- | --- | --- |
| Node.js | [`@waltrack/sdk`](https://www.npmjs.com/package/@waltrack/sdk) | `npm install @waltrack/sdk` |
| Python | [`waltrack`](https://pypi.org/project/waltrack/) | `pip install waltrack` |
| Go | [`waltrack-go`](https://pkg.go.dev/github.com/waltrack/waltrack-go) | `go get github.com/waltrack/waltrack-go` |
| .NET | [`Waltrack`](https://www.nuget.org/packages/Waltrack) | `dotnet add package Waltrack` |
| Ruby | [`waltrack`](https://rubygems.org/gems/waltrack) | `gem install waltrack` |
| PHP | [`waltrack/sdk`](https://packagist.org/packages/waltrack/sdk) | `composer require waltrack/sdk` |
| Java | [`waltrack-java`](https://github.com/waltrack/waltrack-java) | build from source, see its README |
| CLI | [`@waltrack/cli`](https://www.npmjs.com/package/@waltrack/cli) | `npm install -g @waltrack/cli` |
| MCP server | [`@waltrack/mcp`](https://www.npmjs.com/package/@waltrack/mcp) | `npx -y @waltrack/mcp` |

## Related repositories

- [Walmart Price Tracker API](https://github.com/waltrack/walmart-price-tracker-api)
- [Walmart Price Alerts API](https://github.com/waltrack/walmart-price-alerts-api)
- [Walmart Search API](https://github.com/waltrack/walmart-search-api)
- [All Waltrack repositories](https://github.com/waltrack)

## Support

- 📚 Read the [API reference](https://www.waltrack.dev/docs).
- ✉️ Write to [contact@waltrack.dev](mailto:contact@waltrack.dev).
- 🔑 [Get your API key](https://www.waltrack.dev/signup).

---

<p align="center">
  <a href="https://www.waltrack.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="images/logo-dark.svg">
      <img src="images/logo.svg" alt="Waltrack" height="28">
    </picture>
  </a>
  <br>
  <sub>Built by <a href="https://www.waltrack.dev">Waltrack</a>. Examples are released under the MIT license.</sub>
</p>
