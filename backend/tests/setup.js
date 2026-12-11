require('dotenv').config();
const mongoose = require('mongoose');

beforeAll(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret';

  // Use a dedicated test database on your MongoDB Atlas cluster
  const baseUri =
    process.env.MONGO_URI ||
    'mongodb+srv://subhrantanayak6535_db_user:ThVtT5r8FKus1FCE@cluster0.u2luhdo.mongodb.net/';

  // Replace database name with event_booking_test so dev/prod data is never touched
  const testUri = baseUri.includes('mongodb.net/')
    ? baseUri.replace(/mongodb\.net\/[^?]*/, 'mongodb.net/event_booking_test')
    : 'mongodb://127.0.0.1:27017/event_booking_test';

  await mongoose.connect(testUri);
}, 30000);

afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
}, 30000);