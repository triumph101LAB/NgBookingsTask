const express = require('express');
const router = express.Router();
const {bookRoom,getBookings,getBookingById} = require('../controllers/booking.controller')
const authenticate = require('../middleware/auth')
router.post('/book-room', authenticate,bookRoom);
router.get('/',authenticate,getBookings);
router.get('/:id',getBookingById)

module.exports = router;