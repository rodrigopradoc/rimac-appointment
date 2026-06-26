import mysql from 'mysql2/promise';

export class MySQLService {
  async saveAppointment(data: {
    id: string;
    insuredId: string;
    scheduleId: number;
    countryISO: string;
  }): Promise<void> {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });
    try {
      await conn.execute(
        'INSERT INTO appointments (id, insured_id, schedule_id, country_iso, created_at) VALUES (?, ?, ?, ?, NOW())',
        [data.id, data.insuredId, data.scheduleId, data.countryISO]
      );
    } finally {
      await conn.end();
    }
  }
}