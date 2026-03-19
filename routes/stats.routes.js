const express = require('express')
const router = express.Router();
const {getBookingsPerRoom} = require('../controllers/stats.controller')
router.get('/bookings-per-room',getBookingsPerRoom)

module.exports = router;