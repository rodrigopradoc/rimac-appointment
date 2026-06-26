export const swaggerDoc = {
  openapi: '3.0.0',
  info: {
    title: 'Rimac Appointment API',
    version: '1.0.0',
    description: 'API para agendamiento de citas médicas para asegurados de Rimac',
  },
  paths: {
    '/appointments': {
      post: {
        summary: 'Crear agendamiento de cita médica',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['insuredId', 'scheduleId', 'countryISO'],
                properties: {
                  insuredId: {
                    type: 'string',
                    description: 'Código del asegurado de 5 dígitos',
                    example: '00123',
                  },
                  scheduleId: {
                    type: 'number',
                    description: 'Identificador del espacio de agendamiento',
                    example: 100,
                  },
                  countryISO: {
                    type: 'string',
                    enum: ['PE', 'CL'],
                    description: 'Código de país',
                    example: 'PE',
                  },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Agendamiento creado exitosamente',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string', example: 'Agendamiento en proceso' },
                    appointmentId: { type: 'string', example: 'uuid-123' },
                  },
                },
              },
            },
          },
          400: { description: 'Datos inválidos' },
          500: { description: 'Error interno del servidor' },
        },
      },
    },
    '/appointments/{insuredId}': {
      get: {
        summary: 'Listar agendamientos por asegurado',
        parameters: [
          {
            name: 'insuredId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Código del asegurado de 5 dígitos',
            example: '00123',
          },
        ],
        responses: {
          200: {
            description: 'Lista de agendamientos',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    appointments: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          id: { type: 'string' },
                          insuredId: { type: 'string' },
                          scheduleId: { type: 'number' },
                          countryISO: { type: 'string', enum: ['PE', 'CL'] },
                          status: { type: 'string', enum: ['pending', 'completed'] },
                          createdAt: { type: 'string' },
                          updatedAt: { type: 'string' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          400: { description: 'insuredId requerido' },
          500: { description: 'Error interno del servidor' },
        },
      },
    },
  },
};