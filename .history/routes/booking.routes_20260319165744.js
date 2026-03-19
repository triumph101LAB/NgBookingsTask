const express = require('express');
const router = express.Router();
const {bookRoom,getBookings,getBookingById} = require('../controllers/booking.controller')
const authenticate = require('../middleware/')
router.post('/book-room', bookRoom);
router.get('/',getBookings);
router.get('/:id',getBookingById)

module.exports = router;