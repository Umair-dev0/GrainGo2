const mongoose = require('mongoose');

let dbConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('[GrainGo] MONGODB_URI not configured — running with stateful local store.');
    dbConnected = false;
    return false;
  }

  try {
    mongoose.set('bufferCommands', false);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000,
    });
    dbConnected = true;
    console.log(`[GrainGo] MongoDB Connected: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    dbConnected = false;
    console.warn('[GrainGo] MongoDB unreachable — running with stateful local store:', error.message);
    return false;
  }
};

const isMongoConnected = () => dbConnected && mongoose.connection.readyState === 1;

module.exports = { connectDB, isMongoConnected };
