// Load environment variables
require('dotenv').config();

/**
 * Native, non-conflicting API Mesh.
 *
 * Stitches the three Adobe Commerce services so a client can reach whatever it
 * needs, with each service exposed under its NATIVE query names (no prefixes).
 * Conflicts between sources are resolved with `filterSchema` by removing the
 * duplicate field from the source that should not own it:
 *
 *   - Commerce Core  → drops `products` and `categories` (Catalog Service owns
 *     the richer versions); keeps cart, checkout, customer, orders, etc.
 *   - Catalog Service → unfiltered; owns `products`, `categories`,
 *     `productSearch`, and attribute metadata.
 *   - Live Search    → drops `products`, `categories`, `recommendations`;
 *     contributes its search capabilities.
 *
 * Endpoints and credentials come from environment variables, so this config is
 * instance-agnostic — point `.env` at any Commerce instance.
 */
module.exports = {
  meshConfig: {
    responseConfig: {
      includeHTTPDetails: true,
      cache: true,
      CORS: {
        credentials: true,
        exposedHeaders: ['Content-Range', 'X-Content-Range', 'X-Magento-Cache-Id'],
        maxAge: 60480,
        methods: ['GET', 'POST'],
        origin: '*',
      },
    },
    sources: [
      {
        name: 'CommerceGraphQL',
        handler: {
          graphql: {
            endpoint: '{env.ADOBE_COMMERCE_GRAPHQL_ENDPOINT}',
            operationHeaders: {
              'Content-Type': 'application/json',
              Store: "{context.headers['store']}",
            },
          },
        },
        transforms: [
          {
            filterSchema: {
              mode: 'bare',
              filters: ['Query.!products', 'Query.!categories'],
            },
          },
        ],
      },
      {
        name: 'CatalogService',
        handler: {
          graphql: {
            endpoint: '{env.ADOBE_CATALOG_SERVICE_ENDPOINT}',
            operationHeaders: {
              'Content-Type': 'application/json',
              'Magento-Environment-Id': "{context.headers['magento-environment-id']}",
              'Magento-Website-Code': "{context.headers['magento-website-code']}",
              'Magento-Store-View-Code': "{context.headers['magento-store-view-code']}",
              'Magento-Store-Code': "{context.headers['magento-store-code']}",
              'Magento-Customer-Group': "{context.headers['magento-customer-group']}",
              'X-Api-Key': "{context.headers['x-api-key']}",
              Authorization: "{context.headers['authorization']}",
            },
            schemaHeaders: {
              'Magento-Environment-Id': '{env.ADOBE_COMMERCE_ENVIRONMENT_ID}',
              'Magento-Website-Code': '{env.ADOBE_COMMERCE_WEBSITE_CODE}',
              'Magento-Store-View-Code': '{env.ADOBE_COMMERCE_STORE_VIEW_CODE}',
              'Magento-Store-Code': '{env.ADOBE_COMMERCE_STORE_CODE}',
              'x-api-key': '{env.ADOBE_CATALOG_API_KEY}',
            },
          },
        },
      },
      {
        name: 'LiveSearch',
        handler: {
          graphql: {
            endpoint: '{env.ADOBE_CATALOG_SERVICE_ENDPOINT}',
            operationHeaders: {
              'Content-Type': 'application/json',
              'Magento-Environment-Id': "{context.headers['magento-environment-id']}",
              'Magento-Website-Code': "{context.headers['magento-website-code']}",
              'Magento-Store-View-Code': "{context.headers['magento-store-view-code']}",
              'Magento-Store-Code': "{context.headers['magento-store-code']}",
              'Magento-Customer-Group': "{context.headers['magento-customer-group']}",
              'X-Api-Key': 'search_gql',
            },
            schemaHeaders: {
              'Magento-Environment-Id': '{env.ADOBE_COMMERCE_ENVIRONMENT_ID}',
              'Magento-Website-Code': '{env.ADOBE_COMMERCE_WEBSITE_CODE}',
              'Magento-Store-View-Code': '{env.ADOBE_COMMERCE_STORE_VIEW_CODE}',
              'Magento-Store-Code': '{env.ADOBE_COMMERCE_STORE_CODE}',
              'X-Api-Key': 'search_gql',
            },
          },
        },
        transforms: [
          {
            filterSchema: {
              mode: 'bare',
              filters: ['Query.!products', 'Query.!categories', 'Query.!recommendations'],
            },
          },
        ],
      },
    ],
  },
};
