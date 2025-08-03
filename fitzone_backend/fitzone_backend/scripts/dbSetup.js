// scripts/dbSetup.js
const chalk = require('chalk');     
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });// Explicit .env path
const mongoose = require('mongoose');


// ======================
// 1. ENVIRONMENT VALIDATION
// ======================
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error(chalk.red.bold('\n❌ CRITICAL ERROR: MONGODB_URI is missing in .env'));
  console.log(chalk.yellow(`
  Add this to your .env file:
  ----------------------------------
  MONGODB_URI=mongodb://localhost:27017/fitzone
  ----------------------------------
  ` + (process.env.NODE_ENV === 'production' 
    ? chalk.red('For production, use your Atlas connection string!')
    : '')));
  process.exit(1);
}

// ======================
// 2. DATABASE CONNECTION
// ======================
const connectDB = async () => {
  try {
    console.log(chalk.blue('\n⌛ Attempting MongoDB connection...'));
    
    const conn = await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5s
      socketTimeoutMS: 45000 // Close sockets after 45s inactivity
    });

    console.log(chalk.green.bold(`\n✅ MongoDB Connected: ${conn.connection.host}`));
    console.log(chalk.grey(`   Database: ${conn.connection.name}`));
    
    return conn;
  } catch (err) {
    console.error(chalk.red.bold('\n❌ CONNECTION FAILED:'));
    
    // Enhanced error diagnostics
    if (err.name === 'MongoParseError') {
      console.log(chalk.yellow(`
      Invalid connection string format.
      For Local MongoDB: mongodb://localhost:27017/fitzone
      For MongoDB Atlas: mongodb+srv://user:pass@cluster.mongodb.net/fitzone
      `));
    } else if (err.name === 'MongoServerSelectionError') {
      console.log(chalk.yellow(`
      Cannot reach MongoDB server.
      1. Is MongoDB running? Try: ${chalk.white('mongod')}
      2. For Atlas: Check cluster status and IP whitelist
      3. Firewall blocking port 27017? (local)
      `));
    }
    
    process.exit(1);
  }
};

// ======================
// 3. COLLECTION SETUP
// ======================
const setupCollections = async () => {
  const db = mongoose.connection.db;
  
  try {
    // List existing collections for debugging
    const collections = await db.listCollections().toArray();
    console.log(chalk.blue('\n📂 Existing collections:'), collections.map(c => c.name));

    // Auto-creates collections when models are loaded
    require('../models/User');
    require('../models/Workout');
    require('../models/Nutrition');
    
    console.log(chalk.green('\n🔄 Collections synchronized with Mongoose models'));
  } catch (err) {
    console.error(chalk.red.bold('\n❌ SETUP ERROR:'), err.message);
  }
};

// ======================
// 4. MAIN EXECUTION
// ======================
(async () => {
  try {
    await connectDB();
    await setupCollections();
    
    console.log(chalk.green.bold('\n✨ Database setup completed successfully!'));
    console.log(chalk.grey('\nPress Ctrl+C to exit'));
    
    // Keep connection open for inspection
    await new Promise(() => {});
  } catch (err) {
    console.error(chalk.red.bold('\n💥 FATAL ERROR DURING SETUP:'), err.message);
    process.exit(1);
  }
})();