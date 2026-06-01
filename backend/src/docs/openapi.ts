export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'PrimeTradeAI API',
    version: '1.0.0',
    description: 'Versioned REST API with authentication, role-based access, and task CRUD.',
  },
  servers: [
    {
      url: 'http://localhost:4000',
    },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'auth_token',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          email: { type: 'string' },
          role: { type: 'string', enum: ['USER', 'ADMIN'] },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Task: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string', nullable: true },
          status: { type: 'string', enum: ['PENDING', 'IN_PROGRESS', 'DONE'] },
          ownerId: { type: 'string' },
        },
      },
    },
  },
  paths: {
    '/api/v1/auth/register': {
      post: {
        summary: 'Register a user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string' },
                  password: { type: 'string' },
                },
                required: ['name', 'email', 'password'],
              },
            },
          },
        },
        responses: {
          201: { description: 'Created' },
        },
      },
    },
    '/api/v1/auth/login': {
      post: {
        summary: 'Login a user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string' },
                  password: { type: 'string' },
                },
                required: ['email', 'password'],
              },
            },
          },
        },
        responses: {
          200: { description: 'OK' },
        },
      },
    },
    '/api/v1/auth/me': {
      get: {
        security: [{ cookieAuth: [] }],
        summary: 'Get current user',
        responses: {
          200: { description: 'OK' },
        },
      },
    },
    '/api/v1/tasks': {
      get: {
        security: [{ cookieAuth: [] }],
        summary: 'List tasks',
        responses: {
          200: { description: 'OK' },
        },
      },
      post: {
        security: [{ cookieAuth: [] }],
        summary: 'Create task',
        responses: {
          201: { description: 'Created' },
        },
      },
    },
    '/api/v1/tasks/{id}': {
      get: {
        security: [{ cookieAuth: [] }],
        summary: 'Get task by id',
        responses: {
          200: { description: 'OK' },
        },
      },
      put: {
        security: [{ cookieAuth: [] }],
        summary: 'Update task',
        responses: {
          200: { description: 'OK' },
        },
      },
      delete: {
        security: [{ cookieAuth: [] }],
        summary: 'Delete task',
        responses: {
          200: { description: 'OK' },
        },
      },
    },
    '/api/v1/admin/users': {
      get: {
        security: [{ cookieAuth: [] }],
        summary: 'List users for admins',
        responses: {
          200: { description: 'OK' },
        },
      },
    },
  },
} as const;