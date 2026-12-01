import nextEnv from '@next/env';
import { MongoClient } from 'mongodb';

nextEnv.loadEnvConfig(process.cwd());
if (!process.env.MONGODB_URL) throw new Error('未配置 MONGODB_URL');
const client = new MongoClient(process.env.MONGODB_URL, { serverSelectionTimeoutMS: 7000 });
try {
  await client.connect();
  const projects = client.db('junyang-projects').collection('projects');
  const indexes = await projects.indexes();
  for (const [name, key] of [
    ['bid_status_deleted_created', { bidStatus: 1, deletedAt: 1, createdAt: -1, _id: -1 }],
    ['deleted_created', { deletedAt: 1, createdAt: -1, _id: -1 }],
    ['status_deleted', { projectStatus: 1, deletedAt: 1 }],
  ]) {
    const existing = indexes.find(index => JSON.stringify(index.key) === JSON.stringify(key));
    console.log(`projects 索引已就绪：${existing?.name || await projects.createIndex(key, { name, background: true })}`);
  }
} finally {
  await client.close();
}
