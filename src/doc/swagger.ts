import swaggerJsdoc from 'swagger-jsdoc'

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "Student Management System API",
      version: "1.0.0",
      description: "REST API documentation for the Student Management System",
    },

    servers: [
      {
        url: "http://localhost:5000",
        description: "Local development server",
      },
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your JWT access token",
        },
      },

      schemas: {
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Student not found" },
            statusCode: { type: "integer", example: 404 },
          },
        },

        Student: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            name: { type: "string", example: "Abdul" },
            email: {
              type: "string",
              format: "email",
              example: "abdul@example.com",
            },
            age: { type: "integer", example: 22 },
            course: { type: "string", example: "MERN Stack" },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" },
          },
        },

        CreateStudentRequest: {
          type: "object",
          required: ["name", "email", "age", "course"],
          properties: {
            name: { type: "string", example: "Abdul" },
            email: {
              type: "string",
              format: "email",
              example: "abdul@example.com",
            },
            age: { type: "integer", example: 22 },
            course: { type: "string", example: "MERN Stack" },
          },
        },

        UpdateStudentRequest: {
          type: "object",
          description:
            "All fields are optional.",
          properties: {
            name: { type: "string", example: "Abdul Fathah" },
            email: {
              type: "string",
              format: "email",
              example: "abdul@example.com",
            },
            age: { type: "integer", example: 23 },
            course: { type: "string", example: "TypeScript" },
          },
        },

        SafeUser: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            name: { type: "string", example: "Abdul" },
            email: {
              type: "string",
              format: "email",
              example: "abdul@example.com",
            },
            role: {
              type: "string",
              enum: ["admin", "user"],
              example: "user",
            },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" },
          },
        },

        RegisterUserRequest: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string", example: "Abdul" },
            email: {
              type: "string",
              format: "email",
              example: "abdul@example.com",
            },
            password: {
              type: "string",
              format: "password",
              example: "StrongPass123",
            },
          },
        },

        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "abdul@example.com",
            },
            password: {
              type: "string",
              format: "password",
              example: "StrongPass123",
            },
          },
        },

		
      },
    },
  },
  apis: ["./src/modules/**/*.ts"],
};

const swaggerSpec= swaggerJsdoc(options)

export default swaggerSpec

