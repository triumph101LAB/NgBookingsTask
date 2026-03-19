const express = require('express')
const router = express.rou
const {getBookingPerRoom} = require('../controllers/stats.controller')

router.get('/bookings-per-room',getBookingPerRoom)

module.exports = router;