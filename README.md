# Commerce Mesh — Native, Non-Conflicting

An Adobe API Mesh that stitches the three Adobe Commerce services into **one
GraphQL endpoint**, with every service exposed under its **native** query names
(no prefixes). Where two services define the same field, the conflict is resolved
by `filterSchema` — removing the duplicate from the source that should not own it.

Use this as a starting point for a headless storefront or a partner/mobile
integration. The config is **instance-agnostic**: endpoints and credentials come
from environment variables, so point `.env` at any Commerce instance.

## How it's composed

| Source | Owns | Removed (handled elsewhere) |
| --- | --- | --- |
| **CommerceGraphQL** (Commerce Core) | cart, checkout, customer, orders, `categoryList`, … | `products`, `categories` |
| **CatalogService** | `products`, `categories`, `productSearch`, attribute metadata | — |
| **LiveSearch** | search | `products`, `categories`, `recommendations` |

So `products` / `categories` resolve to the richer Catalog Service versions,
search runs through Live Search, and cart/checkout/customer stay on Commerce
Core — all under one native schema, no name collisions.

```
headless-commerce-mesh/
├── mesh.config.js   # Source of truth — sources + filterSchema rules
├── mesh.json        # Generated artifact (do not edit by hand)
├── scripts/
│   ├── build-mesh.js   # mesh.config.js → mesh.json
│   └── update-mesh.js  # Deploy + poll until provisioned
└── .env             # Endpoints + store credentials (git-ignored)
```

## Prerequisites

- Adobe I/O CLI (`aio`) installed, signed in, and pointed at the right
  org / project / workspace (`aio console where`)
- Node.js 18+ and npm

## Setup

```bash
npm install
cp .env.example .env   # then fill in the endpoints, store codes, and catalog key
```

## Build and deploy

```bash
npm run build        # regenerate mesh.json from mesh.config.js
npm run update       # deploy to staging and wait for provisioning
npm run update:prod  # deploy to production
npm run status       # check mesh health
npm run describe     # show mesh details (incl. endpoint URL)
```

## Example queries

Because every service keeps its native names, you query the underlying schemas
directly through the single endpoint:

```graphql
# Commerce Core
query { storeConfig { store_code store_name base_currency_code } }

# Catalog Service (owns products)
query { products(skus: ["sim-starter-kit"]) { sku name } }

# Live Search
query { productSearch(phrase: "phone", page_size: 5) { total_count items { productView { sku name } } } }
```

Send the store context headers — `Store`, plus `Magento-Environment-Id`,
`Magento-Website-Code`, `Magento-Store-Code`, `Magento-Store-View-Code`, and
`x-api-key` for Catalog Service queries.

## Postman collection

`commerce-paas-mesh.postman_collection.json` has ready-to-run requests for both
the mesh and direct-to-service approaches. Import it, fill in the collection
variables (mesh endpoint, Commerce endpoint, environment ID, catalog key), and
Postman auto-fetches the schema by introspection.

## Documentation

- [Adobe Commerce GraphQL API](https://developer.adobe.com/commerce/webapi/graphql/)
- [Adobe API Mesh (App Builder)](https://developer.adobe.com/graphql-mesh-gateway/)

## License

Private - All rights reserved
