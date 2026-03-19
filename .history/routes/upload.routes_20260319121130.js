const express = require('express')
const router = express.Router()
const upload = require('../middleware/upload')
const {uploadImage} = require('../controllers/upload.controller')