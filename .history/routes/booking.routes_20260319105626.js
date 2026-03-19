const express = require('express');
const router = express.Router();
const {bookRoom,getBookings,get} = require('../controllers/booking.controller')