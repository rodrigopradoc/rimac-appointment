import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { Appointment } from '../../domain/entities/appointment.entity';
import { AppointmentRepository } from '../../domain/repositories/appointment.repository';

const client = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
const docClient = DynamoDBDocumentClient.from(client);

export class DynamoDBAppointmentRepository implements AppointmentRepository {
  private tableName = process.env.DYNAMODB_TABLE || 'appointments';

  async save(appointment: Appointment): Promise<void> {
    await docClient.send(new PutCommand({
      TableName: this.tableName,
      Item: appointment,
    }));
  }

  async findByInsuredId(insuredId: string): Promise<Appointment[]> {
    const result = await docClient.send(new QueryCommand({
      TableName: this.tableName,
      IndexName: 'insuredId-index',
      KeyConditionExpression: 'insuredId = :insuredId',
      ExpressionAttributeValues: {
        ':insuredId': insuredId,
      },
    }));
    return (result.Items || []) as Appointment[];
  }

  async updateStatus(id: string, insuredId: string, status: 'pending' | 'completed'): Promise<void> {
    await docClient.send(new UpdateCommand({
      TableName: this.tableName,
      Key: { id, insuredId },
      UpdateExpression: 'SET #status = :status, updatedAt = :updatedAt',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: {
        ':status': status,
        ':updatedAt': new Date().toISOString(),
      },
    }));
  }
}