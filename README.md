# Rimac Appointment API

Sistema de agendamiento de citas médicas para asegurados de Rimac — Softtek Challenge.

## Arquitectura

API Gateway → Lambda (appointment) → DynamoDB + SNS → SQS_PE/SQS_CL → Lambda (appointment_pe/appointment_cl) → RDS MySQL → EventBridge → SQS_CONFIRMATION → Lambda (appointment) → DynamoDB

## Stack Tecnológico

- Node.js + TypeScript
- Serverless Framework
- AWS Lambda, API Gateway, DynamoDB, SNS, SQS, EventBridge, RDS MySQL
- Jest para pruebas unitarias

## Endpoints

### POST /appointments
Crea un nuevo agendamiento.

**Body:**
```json
{
  "insuredId": "00123",
  "scheduleId": 100,
  "countryISO": "PE"
}
```

**Response:**
```json
{
  "message": "Agendamiento en proceso",
  "appointmentId": "uuid-generado"
}
```

### GET /appointments/{insuredId}
Lista los agendamientos de un asegurado.

**Response:**
```json
{
  "appointments": [
    {
      "id": "uuid",
      "insuredId": "00123",
      "scheduleId": 100,
      "countryISO": "PE",
      "status": "pending",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

## Instalación

```bash
npm install
```

## Pruebas

```bash
npm test
```

## Despliegue

```bash
npm run deploy
```

## Variables de entorno

| Variable | Descripción |
|---|---|
| DB_HOST | Host de RDS MySQL |
| DB_USER | Usuario de base de datos |
| DB_PASSWORD | Contraseña de base de datos |
| DB_NAME | Nombre de la base de datos |

## URLs

- **Repositorio:** https://github.com/rodrigopradoc/rimac-appointment
- **Despliegue:** https://or6x3ej2r0.execute-api.us-east-1.amazonaws.com