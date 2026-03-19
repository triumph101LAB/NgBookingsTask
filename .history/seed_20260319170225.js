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
```

---

**Now the full testing flow in Postman:**
```
# 1. Register
POST /auth/register
{ "name": "Triumph", "email": "triumph@gmail.com", "password": "123456" }

# 2. Login
POST /auth/login
{ "email": "triumph@gmail.com", "password": "123456" }
→ copy the token from the response

# 3. Seed rooms
npm run seed
→ copy a roomId from terminal

# 4. Book a room — add token to Authorization header
POST /bookings/book-room
Header: Authorization: Bearer <your_token>
Body: { "roomId": "<roomId_from_seed>" }

# 5. Get all bookings
GET /bookings
Header: Authorization: Bearer <your_token>