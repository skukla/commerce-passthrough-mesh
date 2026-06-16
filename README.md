# Commerce Mesh — Simple Pass-Through

A minimal Adobe API Mesh that exposes a single upstream — the Adobe Commerce
GraphQL endpoint — **as-is**. There are no prefixes, no schema stitching, no
custom resolvers, and no schema filtering: every Commerce query and mutation is
available unchanged through the mesh.

Use this as a clean starting point. Add sources, transforms, or resolvers to
`mesh.config.js` as your demo needs them.

## How it works

`mesh.config.js` defines one GraphQL source pointing at
`ADOBE_COMMERCE_GRAPHQL_ENDPOINT`. The build step copies that config into
`mesh.json` (the artifact API Mesh deploys). `{env.*}` placeholders are resolved
at deploy time from the `.env` file in this directory.

```
headless-commerce-mesh/
├── mesh.config.js   # Source of truth — the pass-through definition
├── mesh.json        # Generated artifact (do not edit by hand)
├── scripts/
│   ├── build-mesh.js   # mesh.config.js → mesh.json
│   └── update-mesh.js  # Deploy + poll until provisioned
└── .env             # Endpoint + store credentials (git-ignored)
```

## Prerequisites

- Adobe I/O CLI (`aio`) installed, signed in, and pointed at the right
  org / project / workspace (`aio console where`)
- Node.js 18+ and npm

## Setup

```bash
npm install
cp .env.example .env   # then fill in ADOBE_COMMERCE_GRAPHQL_ENDPOINT, store codes, etc.
```

## Build and deploy

```bash
npm run build        # regenerate mesh.json from mesh.config.js
npm run update       # deploy to staging and wait for provisioning
npm run update:prod  # deploy to production
npm run status       # check mesh health
npm run describe     # show mesh details (incl. endpoint URL)
```

## Example query

Because it's a straight pass-through, you query the Commerce schema directly:

```graphql
query {
  categoryList(filters: { ids: { eq: "2" } }) {
    name
    children { name url_key }
  }
}
```

Send the `Store` header (e.g. `Store: citisignal_us`) to scope the request to a
store view.

## License

Private - All rights reserved
