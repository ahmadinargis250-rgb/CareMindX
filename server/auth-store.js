import { MongoClient } from 'mongodb'

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/caremindx'

export async function connectAuthDb() {
  const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 5000 })
  await client.connect()
  const db = client.db()
  await Promise.all([
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('sessions').createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('accountTokens').createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection('accountTokens').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('accountTokens').createIndex({ userId: 1, purpose: 1 }),
    db.collection('psychologistApplications').createIndex({ status: 1, createdAt: -1 }),
    db.collection('auditLogs').createIndex({ createdAt: -1 }),
    db.collection('auditLogs').createIndex({ adminId: 1, createdAt: -1 }),
    db.collection('appointments').createIndex({ patientId: 1, date: 1 }),
    db.collection('appointments').createIndex({ psychologistId: 1, date: 1, time: 1 }),
    db.collection('moodEntries').createIndex({ patientId: 1, recordedAt: -1 }),
    db.collection('healthRecords').createIndex({ patientId: 1, uploadedAt: -1 }),
    db.collection('notifications').createIndex({ patientId: 1, createdAt: -1 }),
  ])
  return { client, db }
}
