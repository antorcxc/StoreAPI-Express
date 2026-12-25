import type { OpenAPIV3 } from 'openapi-types';

const openApiSpec: OpenAPIV3.Document = {
  openapi: '3.0.3',
  info: {
    title: 'StoreAPI',
    version: '1.0.0',
    description: 'Explore the authenticated Client, Supplier, Product, and Order APIs. This API has no login or token-issuance endpoint. For local-only testing, create a JWT_SECRET in the git-ignored .env, sign an HS256 JWT with a nonempty sub and a short future expiry, then enter that token using Authorize. This is not real user authentication; production requires a trusted token issuer.',
  },
  servers: [{ url: '/' }],
  tags: [
    { name: 'Clients', description: 'Manage client contact records.' },
    { name: 'Suppliers', description: 'Manage supplier names and contact emails.' },
    { name: 'Products', description: 'Manage product names, SKUs, sale prices, and stock quantities.' },
    { name: 'Orders', description: 'Manage orders and their price-snapshotted product lines.' },
  ],
  paths: {
    '/clients': {
      get: {
        tags: ['Clients'],
        summary: 'List clients',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Client records.',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Client' },
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      post: {
        tags: ['Clients'],
        summary: 'Create a client',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateClient' },
              example: { name: 'Ada Lovelace', email: 'ada@example.com', phone: '+1-555-0100' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Client created.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Client' } } },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '409': { $ref: '#/components/responses/EmailConflict' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/clients/{id}': {
      parameters: [{
        name: 'id',
        in: 'path',
        required: true,
        description: 'Positive integer Client ID.',
        schema: { type: 'integer', minimum: 1 },
      }],
      get: {
        tags: ['Clients'],
        summary: 'Get a client',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Client record.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Client' } } },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/NotFound' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      patch: {
        tags: ['Clients'],
        summary: 'Update a client',
        description: 'Provide at least one field to update. Unknown fields are rejected.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateClient' },
              example: { phone: '+1-555-0101' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Updated client record.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Client' } } },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/NotFound' },
          '409': { $ref: '#/components/responses/EmailConflict' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      delete: {
        tags: ['Clients'],
        summary: 'Delete a client',
        security: [{ bearerAuth: [] }],
        responses: {
          '204': { description: 'Client deleted; no response body.' },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/NotFound' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/suppliers': {
      get: {
        tags: ['Suppliers'],
        summary: 'List suppliers',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Supplier records.',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Supplier' },
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      post: {
        tags: ['Suppliers'],
        summary: 'Create a supplier',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateSupplier' },
              example: { name: 'Northwind Parts', contactEmail: 'orders@northwind.example' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Supplier created.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Supplier' } } },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '409': { $ref: '#/components/responses/SupplierEmailConflict' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/suppliers/{id}': {
      parameters: [{
        name: 'id',
        in: 'path',
        required: true,
        description: 'Positive integer Supplier ID.',
        schema: { type: 'integer', minimum: 1 },
      }],
      get: {
        tags: ['Suppliers'],
        summary: 'Get a supplier',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Supplier record.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Supplier' } } },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/SupplierNotFound' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      patch: {
        tags: ['Suppliers'],
        summary: 'Update a supplier',
        description: 'Provide at least one field to update. Unknown fields are rejected.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateSupplier' },
              example: { contactEmail: 'purchasing@northwind.example' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Updated supplier record.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Supplier' } } },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/SupplierNotFound' },
          '409': { $ref: '#/components/responses/SupplierEmailConflict' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      delete: {
        tags: ['Suppliers'],
        summary: 'Delete a supplier',
        security: [{ bearerAuth: [] }],
        responses: {
          '204': { description: 'Supplier deleted; no response body.' },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/SupplierNotFound' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/products': {
      get: {
        tags: ['Products'],
        summary: 'List products',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Product records. Decimal sale prices are serialized as exact decimal strings.',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Product' },
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      post: {
        tags: ['Products'],
        summary: 'Create a product',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateProduct' },
              example: { name: 'Mechanical Keyboard', sku: 'KEY-001', salePrice: 79.99, stockQuantity: 25 },
            },
          },
        },
        responses: {
          '201': {
            description: 'Product created.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Product' } } },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '409': { $ref: '#/components/responses/ProductSkuConflict' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/products/{id}': {
      parameters: [{
        name: 'id',
        in: 'path',
        required: true,
        description: 'Positive integer Product ID.',
        schema: { type: 'integer', minimum: 1 },
      }],
      get: {
        tags: ['Products'],
        summary: 'Get a product',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Product record with an exact decimal string sale price.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Product' } } },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/ProductNotFound' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      patch: {
        tags: ['Products'],
        summary: 'Update a product',
        description: 'Provide at least one field to update. Unknown fields are rejected.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateProduct' },
              example: { salePrice: 74.99, stockQuantity: 20 },
            },
          },
        },
        responses: {
          '200': {
            description: 'Updated product record with an exact decimal string sale price.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Product' } } },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/ProductNotFound' },
          '409': { $ref: '#/components/responses/ProductSkuConflict' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      delete: {
        tags: ['Products'],
        summary: 'Delete a product',
        security: [{ bearerAuth: [] }],
        responses: {
          '204': { description: 'Product deleted; no response body.' },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/ProductNotFound' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/orders': {
      get: {
        tags: ['Orders'],
        summary: 'List orders',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Orders with product lines and safe product details. Money values are exact decimal strings.',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Order' } },
              },
            },
          },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      post: {
        tags: ['Orders'],
        summary: 'Create an order',
        description: 'The server snapshots each product salePrice as unitPrice and calculates totalAmount as the sum of unitPrice × quantity only; no tax, discount, or shipping fees are included. Duplicate product IDs are rejected.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateOrder' },
              example: {
                clientId: 1,
                shippingAddress: '123 Main Street',
                items: [{ productId: 1, quantity: 2 }],
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Order created with price-snapshotted product lines.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Order' } } },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/NotFound' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/orders/{id}': {
      parameters: [{
        name: 'id',
        in: 'path',
        required: true,
        description: 'Positive integer Order ID.',
        schema: { type: 'integer', minimum: 1 },
      }],
      get: {
        tags: ['Orders'],
        summary: 'Get an order',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Order with product lines and safe product details.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Order' } } },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/NotFound' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      patch: {
        tags: ['Orders'],
        summary: 'Update order header or delivery metadata',
        description: 'Provide at least one allowlisted field. Product lines and totalAmount cannot be changed through PATCH; unknown fields are rejected.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateOrder' },
              example: { status: 'PROCESSING', shippingAddress: '456 Oak Avenue' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Updated order with its unchanged product lines.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Order' } } },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/NotFound' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      delete: {
        tags: ['Orders'],
        summary: 'Delete an order',
        description: 'Order product lines are deleted with the order.',
        security: [{ bearerAuth: [] }],
        responses: {
          '204': { description: 'Order and its product lines deleted; no response body.' },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/Unauthorized' },
          '404': { $ref: '#/components/responses/NotFound' },
          '429': { $ref: '#/components/responses/RateLimited' },
          '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Requires an HS256 JWT with a nonempty sub claim; expiration is verified when present. There is no login/token endpoint. For local-only testing, set a random JWT_SECRET in the git-ignored .env, mint a short-lived development token with jsonwebtoken and a future exp, and paste it here. Do not use manual token minting as production authentication.',
      },
    },
    schemas: {
      Client: {
        type: 'object',
        required: ['id', 'name', 'email', 'phone'],
        properties: {
          id: { type: 'integer', readOnly: true, example: 1 },
          name: { type: 'string', minLength: 1, example: 'Ada Lovelace' },
          email: { type: 'string', format: 'email', example: 'ada@example.com' },
          phone: { type: 'string', minLength: 1, example: '+1-555-0100' },
        },
      },
      Supplier: {
        type: 'object',
        required: ['id', 'name', 'contactEmail'],
        properties: {
          id: { type: 'integer', readOnly: true, example: 1 },
          name: { type: 'string', minLength: 1, example: 'Northwind Parts' },
          contactEmail: { type: 'string', format: 'email', example: 'orders@northwind.example' },
        },
      },
      Product: {
        type: 'object',
        required: ['id', 'name', 'sku', 'salePrice', 'stockQuantity'],
        properties: {
          id: { type: 'integer', readOnly: true, example: 1 },
          name: { type: 'string', minLength: 1, example: 'Mechanical Keyboard' },
          sku: { type: 'string', minLength: 1, example: 'KEY-001' },
          salePrice: { type: 'string', pattern: '^\\d+(\\.\\d+)?$', example: '79.99' },
          stockQuantity: { type: 'integer', minimum: 0, example: 25 },
        },
      },
      OrderProduct: {
        type: 'object',
        required: ['productId', 'quantity', 'unitPrice', 'product'],
        properties: {
          productId: { type: 'integer', minimum: 1 },
          quantity: { type: 'integer', minimum: 1 },
          unitPrice: { type: 'string', pattern: '^\\d+(\\.\\d+)?$' },
          product: {
            type: 'object',
            required: ['id', 'name', 'sku'],
            properties: {
              id: { type: 'integer', readOnly: true },
              name: { type: 'string' },
              sku: { type: 'string' },
            },
          },
        },
      },
      Order: {
        type: 'object',
        required: [
          'id', 'clientId', 'deliveryId', 'status', 'deliveryStatus',
          'shippingAddress', 'totalAmount', 'deliveredAt', 'createdAt', 'productOrders',
        ],
        properties: {
          id: { type: 'integer', readOnly: true },
          clientId: { type: 'integer', minimum: 1 },
          deliveryId: { type: 'integer', minimum: 1, nullable: true },
          status: { type: 'string', default: 'PENDING', description: 'Defaults to PENDING.' },
          deliveryStatus: { type: 'string', default: 'PENDING', description: 'Defaults to PENDING.' },
          shippingAddress: { type: 'string', minLength: 1 },
          totalAmount: { type: 'string', pattern: '^\\d+(\\.\\d+)?$' },
          deliveredAt: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time', readOnly: true },
          productOrders: { type: 'array', items: { $ref: '#/components/schemas/OrderProduct' } },
        },
      },
      CreateClient: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'email', 'phone'],
        properties: {
          name: { type: 'string', minLength: 1 },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string', minLength: 1 },
        },
      },
      UpdateClient: {
        type: 'object',
        additionalProperties: false,
        minProperties: 1,
        properties: {
          name: { type: 'string', minLength: 1 },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string', minLength: 1 },
        },
      },
      CreateSupplier: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'contactEmail'],
        properties: {
          name: { type: 'string', minLength: 1 },
          contactEmail: { type: 'string', format: 'email' },
        },
      },
      UpdateSupplier: {
        type: 'object',
        additionalProperties: false,
        minProperties: 1,
        properties: {
          name: { type: 'string', minLength: 1 },
          contactEmail: { type: 'string', format: 'email' },
        },
      },
      CreateProduct: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'sku', 'salePrice', 'stockQuantity'],
        properties: {
          name: { type: 'string', minLength: 1 },
          sku: { type: 'string', minLength: 1 },
          salePrice: { type: 'number', minimum: 0 },
          stockQuantity: { type: 'integer', minimum: 0 },
        },
      },
      UpdateProduct: {
        type: 'object',
        additionalProperties: false,
        minProperties: 1,
        properties: {
          name: { type: 'string', minLength: 1 },
          sku: { type: 'string', minLength: 1 },
          salePrice: { type: 'number', minimum: 0 },
          stockQuantity: { type: 'integer', minimum: 0 },
        },
      },
      CreateOrder: {
        type: 'object',
        additionalProperties: false,
        required: ['clientId', 'shippingAddress', 'items'],
        properties: {
          clientId: { type: 'integer', minimum: 1 },
          deliveryId: { type: 'integer', minimum: 1 },
          shippingAddress: { type: 'string', minLength: 1 },
          items: {
            type: 'array',
            minItems: 1,
            items: {
              type: 'object',
              additionalProperties: false,
              required: ['productId', 'quantity'],
              properties: {
                productId: { type: 'integer', minimum: 1 },
                quantity: { type: 'integer', minimum: 1 },
              },
            },
          },
        },
      },
      UpdateOrder: {
        type: 'object',
        additionalProperties: false,
        minProperties: 1,
        properties: {
          clientId: { type: 'integer', minimum: 1 },
          deliveryId: { type: 'integer', minimum: 1, nullable: true },
          deliveredAt: { type: 'string', format: 'date-time', nullable: true },
          status: { type: 'string', minLength: 1 },
          deliveryStatus: { type: 'string', minLength: 1 },
          shippingAddress: { type: 'string', minLength: 1 },
        },
      },
      ErrorResponse: {
        type: 'object',
        required: ['error'],
        properties: {
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    section: { type: 'string', enum: ['body', 'params', 'query'] },
                    path: { type: 'array', items: { type: 'string' } },
                    message: { type: 'string' },
                    code: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },
    responses: {
      ValidationError: {
        description: 'Request values failed Zod validation.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      Unauthorized: {
        description: 'A bearer token is missing, invalid, or expired.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      NotFound: {
        description: 'The requested resource, client, or product does not exist.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      EmailConflict: {
        description: 'A client already uses the submitted email address.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      SupplierNotFound: {
        description: 'The requested supplier does not exist.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      SupplierEmailConflict: {
        description: 'A supplier already uses the submitted contact email address.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      ProductNotFound: {
        description: 'The requested product does not exist.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      ProductSkuConflict: {
        description: 'A product already uses the submitted SKU.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      RateLimited: {
        description: 'The client exceeded the request rate limit.',
        content: {
          'text/plain': {
            schema: { type: 'string' },
            example: 'Too many requests, please try again later.',
          },
        },
      },
      InternalError: {
        description: 'Server configuration or internal error.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
    },
  },
};

export default openApiSpec;
