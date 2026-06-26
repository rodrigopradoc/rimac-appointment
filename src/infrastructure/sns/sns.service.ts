import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { Appointment } from '../../domain/entities/appointment.entity';

const snsClient = new SNSClient({ region: process.env.AWS_REGION || 'us-east-1' });

export class SNSService {
  private topicArn = process.env.SNS_TOPIC_ARN || '';

  async publishAppointment(appointment: Appointment): Promise<void> {
    await snsClient.send(new PublishCommand({
      TopicArn: this.topicArn,
      Message: JSON.stringify(appointment),
      MessageAttributes: {
        countryISO: {
          DataType: 'String',
          StringValue: appointment.countryISO,
        },
      },
    }));
  }
}