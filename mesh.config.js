// Load environment variables
require('dotenv').config();

/**
 * Simple pass-through API Mesh.
 *
 * Exposes a single upstream — the Adobe Commerce GraphQL endpoint — as-is,
 * with no prefixes, schema stitching, custom resolvers, or schema filtering.
 * Every Commerce query and mutation is available unchanged through the mesh.
 */
module.exports = {
  meshConfig: {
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
      },
    ],
    responseConfig: {
      CORS: {
        credentials: true,
        maxAge: 60480,
        methods: ['GET', 'POST'],
        origin: '*',
      },
    },
  },
};
