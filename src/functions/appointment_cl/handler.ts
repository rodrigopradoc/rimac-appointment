import { SQSEvent } from 'aws-lambda';
import { EventBridgeClient, PutEventsCommand } from '@aws-sdk/client-eventbridge';
import { MySQLService } from '../../infrastructure/mysql/mysql.service';

const eventBridgeClient = new EventBridgeClient({ region: process.env.AWS_REGION || 'us-east-1' });
const mysqlService = new MySQLService();

export const handler = async (event: SQSEvent): Promise<void> => {
  for (const record of event.Records) {
    try {
      const body = JSON.parse(record.body);
      const appointment = JSON.parse(body.Message);

      console.log('Processing CL appointment:', appointment);

      await mysqlService.saveAppointment({
        id: appointment.id,
        insuredId: appointment.insuredId,
        scheduleId: appointment.scheduleId,
        countryISO: appointment.countryISO,
      });

      await eventBridgeClient.send(new PutEventsCommand({
        Entries: [
          {
            EventBusName: process.env.EVENTBRIDGE_BUS,
            Source: 'appointment.service',
            DetailType: 'AppointmentConfirmed',
            Detail: JSON.stringify({
              id: appointment.id,
              insuredId: appointment.insuredId,
              countryISO: appointment.countryISO,
            }),
          },
        ],
      }));

      console.log(`CL Appointment ${appointment.id} confirmed`);
    } catch (error) {
      console.error('Error processing CL appointment:', error);
      throw error;
    }
  }
};