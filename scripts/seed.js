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

async function seedDatabase() {
  console.log('======================================================');
  console.log('   Wedding Vendor Marketplace - Database Seeder       ');
  console.log('======================================================\n');

  const maskedUri = MONGODB_URI.replace(/:[^:@]+@/, ':****@');
  console.log(`Connecting to MongoDB at:\n> ${maskedUri}\n`);

  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log('✓ Successfully connected to MongoDB database!');

    const rawDb = mongoose.connection.db;
    const dbName = rawDb.databaseName;
    console.log(`Active Database: "${dbName}"\n`);

    // Load data from data/db.json
    const dbJsonPath = path.join(__dirname, '..', 'data', 'db.json');
    if (!fs.existsSync(dbJsonPath)) {
      throw new Error(`Data file not found at: ${dbJsonPath}`);
    }

    const data = JSON.parse(fs.readFileSync(dbJsonPath, 'utf8'));

    const collections = [
      { name: 'categories', data: data.categories || [] },
      { name: 'users', data: data.users || [] },
      { name: 'vendors', data: data.vendors || [] },
      { name: 'bookings', data: data.bookings || [] },
      { name: 'reviews', data: data.reviews || [] },
      { name: 'budgets', data: data.budgets || [] },
      { name: 'wishlists', data: data.wishlists || [] },
      { name: 'availabilities', data: data.availability || [] },
    ];

    console.log('Seeding collections:');
    for (const col of collections) {
      const collection = rawDb.collection(col.name);
      await collection.deleteMany({});
      if (col.data.length > 0) {
        await collection.insertMany(col.data);
      }
      console.log(`  ✓ [${col.name.padEnd(14)}] -> ${col.data.length} documents seeded`);
    }

    console.log('\n======================================================');
    console.log('✓ MongoDB is fully initialized and ready for production!');
    console.log('======================================================\n');
    await mongoose.disconnect();
  } catch (err) {
    console.error('\n⚠️  Notice: Could not connect to MongoDB server.');
    console.error(`Error details: ${err.message}\n`);
    console.log('To connect to MongoDB:');
    console.log('1. For MongoDB Atlas (Cloud):');
    console.log('   Set MONGODB_URI in your .env.local file:');
    console.log('   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/wedding_marketplace?retryWrites=true&w=majority\n');
    console.log('2. For Local MongoDB:');
    console.log('   Start your local MongoDB service (e.g. "mongod" or start the Windows MongoDB service),');
    console.log('   and verify it is running on mongodb://127.0.0.1:27017/wedding_marketplace\n');
    console.log('✓ Resilient Fallback: The application will automatically continue running seamlessly');
    console.log('  using the local database store in data/db.json until MongoDB is reachable.');
  }
}

seedDatabase();
