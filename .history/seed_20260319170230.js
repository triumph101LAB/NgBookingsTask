const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Room = require('./models/Room');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    await Room.deleteMany({});

    const rooms = await Room.insertMany([
      { name: 'Room A', available: true },
      { name: 'Room B', available: true },
      { name: 'Room C', available: true },
      { name: 'Room D', available: true },
    ]);

    console.log(`${rooms.length} rooms seeded`);
    rooms.forEach(r => console.log(`  ${r.name}: ${r._id}`));

    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
