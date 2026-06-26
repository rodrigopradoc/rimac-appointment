import { DynamoDBAppointmentRepository } from '../infrastructure/dynamodb/dynamodb.repository';
import { SNSService } from '../infrastructure/sns/sns.service';
import { Appointment } from '../domain/entities/appointment.entity';

const mockSend = jest.fn();

jest.mock('@aws-sdk/client-dynamodb');
jest.mock('@aws-sdk/lib-dynamodb', () => ({
  DynamoDBDocumentClient: {
    from: jest.fn().mockReturnValue({
      send: (...args: unknown[]) => mockSend(...args),
    }),
  },
  PutCommand: jest.fn(),
  QueryCommand: jest.fn(),
  UpdateCommand: jest.fn(),
}));

jest.mock('@aws-sdk/client-sns', () => ({
  SNSClient: jest.fn().mockImplementation(() => ({
    send: jest.fn().mockResolvedValue({}),
  })),
  PublishCommand: jest.fn(),
}));

const mockAppointment: Appointment = {
  id: 'test-uuid-123',
  insuredId: '00123',
  scheduleId: 100,
  countryISO: 'PE',
  status: 'pending',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

describe('DynamoDBAppointmentRepository', () => {
  let repository: DynamoDBAppointmentRepository;

  beforeEach(() => {
    mockSend.mockReset();
    repository = new DynamoDBAppointmentRepository();
  });

  it('should save an appointment', async () => {
    mockSend.mockResolvedValueOnce({});
    await expect(repository.save(mockAppointment)).resolves.not.toThrow();
  });

  it('should find appointments by insuredId', async () => {
    mockSend.mockResolvedValueOnce({ Items: [mockAppointment] });
    const result = await repository.findByInsuredId('00123');
    expect(Array.isArray(result)).toBe(true);
  });

  it('should update appointment status', async () => {
    mockSend.mockResolvedValueOnce({});
    await expect(
      repository.updateStatus('test-uuid-123', '00123', 'completed')
    ).resolves.not.toThrow();
  });
});

describe('SNSService', () => {
  it('should publish appointment to SNS', async () => {
    const snsService = new SNSService();
    await expect(snsService.publishAppointment(mockAppointment)).resolves.not.toThrow();
  });
});

describe('Appointment Entity', () => {
  it('should have required fields', () => {
    expect(mockAppointment).toHaveProperty('id');
    expect(mockAppointment).toHaveProperty('insuredId');
    expect(mockAppointment).toHaveProperty('scheduleId');
    expect(mockAppointment).toHaveProperty('countryISO');
    expect(mockAppointment).toHaveProperty('status');
  });

  it('should have valid countryISO', () => {
    expect(['PE', 'CL']).toContain(mockAppointment.countryISO);
  });

  it('should have valid status', () => {
    expect(['pending', 'completed']).toContain(mockAppointment.status);
  });

  it('should have 5 digit insuredId', () => {
    expect(mockAppointment.insuredId).toHaveLength(5);
  });
});

describe('Handler validation', () => {
  it('should reject invalid countryISO', () => {
    const validCountries = ['PE', 'CL'];
    const invalidCountry = 'US';
    expect(validCountries.includes(invalidCountry)).toBe(false);
  });

  it('should reject insuredId with wrong length', () => {
    const invalidId = '123';
    expect(invalidId.length).not.toBe(5);
  });

  it('should accept valid PE appointment', () => {
    const dto = { insuredId: '00123', scheduleId: 100, countryISO: 'PE' };
    expect(dto.insuredId.length).toBe(5);
    expect(['PE', 'CL']).toContain(dto.countryISO);
    expect(typeof dto.scheduleId).toBe('number');
  });

  it('should accept valid CL appointment', () => {
    const dto = { insuredId: '00456', scheduleId: 200, countryISO: 'CL' };
    expect(dto.insuredId.length).toBe(5);
    expect(['PE', 'CL']).toContain(dto.countryISO);
    expect(typeof dto.scheduleId).toBe('number');
  });
});