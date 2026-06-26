import { APIGatewayProxyEventV2, APIGatewayProxyResultV2, SQSEvent } from 'aws-lambda';
import { randomUUID } from 'crypto';
import { Appointment, CreateAppointmentDTO } from '../../domain/entities/appointment.entity';
import { DynamoDBAppointmentRepository } from '../../infrastructure/dynamodb/dynamodb.repository';
import { SNSService } from '../../infrastructure/sns/sns.service';

const repository = new DynamoDBAppointmentRepository();
const snsService = new SNSService();

export const handler = async (
  event: APIGatewayProxyEventV2 | SQSEvent
): Promise<APIGatewayProxyResultV2 | void> => {

  if ('Records' in event && event.Records[0]?.eventSource === 'aws:sqs') {
    return handleConfirmation(event as SQSEvent);
  }

  const httpEvent = event as APIGatewayProxyEventV2;
  if (httpEvent.requestContext?.http?.method === 'POST') {
    return handleCreate(httpEvent);
  }

  return handleGet(httpEvent);
};

const handleCreate = async (event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> => {
  try {
    const body = JSON.parse(event.body || '{}') as CreateAppointmentDTO;

    if (!body.insuredId || !body.scheduleId || !body.countryISO) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'insuredId, scheduleId y countryISO son requeridos' }),
      };
    }

    if (!['PE', 'CL'].includes(body.countryISO)) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'countryISO debe ser PE o CL' }),
      };
    }

    if (body.insuredId.length !== 5) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'insuredId debe tener 5 dígitos' }),
      };
    }

    const now = new Date().toISOString();
    const appointment: Appointment = {
      id: randomUUID(),
      insuredId: body.insuredId,
      scheduleId: body.scheduleId,
      countryISO: body.countryISO,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };

    await repository.save(appointment);
    await snsService.publishAppointment(appointment);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Agendamiento en proceso',
        appointmentId: appointment.id,
      }),
    };
  } catch (error) {
    console.error('Error creating appointment:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Error interno del servidor' }),
    };
  }
};

const handleGet = async (event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> => {
  try {
    const insuredId = event.pathParameters?.insuredId;

    if (!insuredId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'insuredId es requerido' }),
      };
    }

    const appointments = await repository.findByInsuredId(insuredId);

    return {
      statusCode: 200,
      body: JSON.stringify({ appointments }),
    };
  } catch (error) {
    console.error('Error getting appointments:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Error interno del servidor' }),
    };
  }
};

const handleConfirmation = async (event: SQSEvent): Promise<void> => {
  for (const record of event.Records) {
    try {
      const body = JSON.parse(record.body);
      const detail = body.detail || JSON.parse(body.Message || '{}');
      const { id, insuredId } = detail;

      if (id && insuredId) {
        await repository.updateStatus(id, insuredId, 'completed');
        console.log(`Appointment ${id} updated to completed`);
      }
    } catch (error) {
      console.error('Error processing confirmation:', error);
    }
  }
};