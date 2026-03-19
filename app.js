const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes — uncomment as you build each task
app.use('/bookings', require('./routes/booking.routes'));
app.use('/', require('./routes/upload.routes'));
app.use('/stats', require('./routes/stats.routes'))
app.use('/auth',require('./routes/auth.routes'))
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/seed', async (req, res) => {
  const Room = require('./models/rooms');
  const room = await Room.create({ name: 'Room A', available: true });
  res.json(room);
});


const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;