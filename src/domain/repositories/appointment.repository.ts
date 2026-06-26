import { Appointment, CreateAppointmentDTO } from '../entities/appointment.entity';

export interface AppointmentRepository {
  save(appointment: Appointment): Promise<void>;
  findByInsuredId(insuredId: string): Promise<Appointment[]>;
  updateStatus(id: string, insuredId: string, status: 'pending' | 'completed'): Promise<void>;
}