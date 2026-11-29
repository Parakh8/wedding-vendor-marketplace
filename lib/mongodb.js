import mongoose from 'mongoose';

// Auto-sanitize MongoDB URI to safely handle special characters like '@' in passwords
export function sanitizeMongoUri(rawUri) {
  if (!rawUri || typeof rawUri !== 'string' || !rawUri.startsWith('mongodb')) {
    return rawUri;
  }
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
  } catch (e) {
    // Return original if regex parsing fails
  }
  return rawUri;
}

const rawUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wedding_marketplace';
const MONGODB_URI = sanitizeMongoUri(rawUri);

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null, lastFailedAt: 0 };
}

export async function connectToDatabase() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: process.env.MONGODB_TIMEOUT_MS ? Number(process.env.MONGODB_TIMEOUT_MS) : 2500,
    };

    const cleanUri = sanitizeMongoUri(process.env.MONGODB_URI || MONGODB_URI);
    const maskedUri = cleanUri.replace(/:[^:@]+@/, ':****@');

    cached.promise = mongoose.connect(cleanUri, opts).then((mongooseInstance) => {
      console.log('✓ Successfully connected to MongoDB:', maskedUri);
      cached.lastFailedAt = 0;
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (e) {
    cached.promise = null;
    cached.lastFailedAt = Date.now();
    throw e;
  }
}

export default connectToDatabase;
