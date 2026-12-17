import mongoose from 'mongoose';
import dns from 'node:dns';
export default async function connectDB() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
  if (process.env.MONGO_DNS_SERVERS) {
    const servers = process.env.MONGO_DNS_SERVERS.split(',').map(server => server.trim()).filter(Boolean);
    if (servers.length) dns.setServers(servers);
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
}
