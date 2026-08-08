import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * MongoDB Atlas connection.
 *
 * One connection for the process lifetime — Mongoose pools underneath, so
 * calling this more than once is wasteful rather than useful.
 */
export async function connectDB() {
  // Reject unknown fields in queries instead of silently ignoring them.
  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(env.MONGODB_URI, {
      // Fail fast if Atlas is unreachable rather than hanging the request.
      serverSelectionTimeoutMS: 10_000,
    });
    console.log(`[db] connected → ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    console.error(`[db] connection failed: ${err.message}`);
    console.error(
      '[db] Check MONGODB_URI, the database user password, and that your IP is ' +
        'allowed under Atlas → Network Access.',
    );
    process.exit(1);
  }
}

export async function disconnectDB() {
  await mongoose.connection.close();
}
