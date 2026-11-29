const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// Helper to load .env.local if present
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
        const [k, ...v] = trimmed.split('=');
        const key = k.trim();
        const val = v.join('=').trim().replace(/^["']|["']$/g, '');
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}

loadEnv();

function sanitizeMongoUri(rawUri) {
  if (!rawUri || typeof rawUri !== 'string' || !rawUri.startsWith('mongodb')) return rawUri;
  try {
    const match = rawUri.match(/^(mongodb(?:\+srv)?:\/\/)([^:]+):(.*)@([^@\/]+)(\/.*)?$/);
    if (match) {
      const prefix = match[1];
      const user = match[2];
      const pass = decodeURIComponent(match[3]);
      const host = match[4];
      const rest = match[5] || '';
      return `${prefix}${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}${rest}`;
    }
  } catch (e) {}
  return rawUri;
}

const rawUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wedding_marketplace';
const MONGODB_URI = sanitizeMongoUri(rawUri);

async function testConnection() {
  console.log('======================================================');
  console.log('   Testing MongoDB Database Connection                ');
  console.log('======================================================\n');

  const maskedUri = MONGODB_URI.replace(/:[^:@]+@/, ':****@');
  console.log(`Connecting to: ${maskedUri}`);

  try {
    const startTime = Date.now();
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
    });
    const duration = Date.now() - startTime;
    console.log(`✓ Connected successfully in ${duration}ms!\n`);

    const rawDb = mongoose.connection.db;
    console.log(`Database Name: ${rawDb.databaseName}`);

    const collections = await rawDb.listCollections().toArray();
    console.log(`Total Collections: ${collections.length}\n`);

    for (const col of collections) {
      const count = await rawDb.collection(col.name).countDocuments();
      console.log(`  • ${col.name}: ${count} document(s)`);
    }

    console.log('\n✓ MongoDB connection is healthy and operational.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Connection Failed:', err.message);
    if (MONGODB_URI.includes('127.0.0.1') || MONGODB_URI.includes('localhost')) {
      console.log('\n💡 Notice: No local MongoDB server is running on port 27017.');
      console.log('To connect with MongoDB Atlas:');
      console.log('1. Go to cloud.mongodb.com and log in.');
      console.log('2. Click "Connect" on your Cluster -> Choose "Drivers" (Node.js).');
      console.log('3. Copy the mongodb+srv:// connection string and update MONGODB_URI in .env.local');
    }
    console.error('\nPlease verify your MONGODB_URI in .env.local\n');
    process.exit(1);
  }
}

testConnection();
