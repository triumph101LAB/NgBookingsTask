const express = require("express")
//const cors = require('cors')
const path = require('path')
const connectDB = require('./config/db')
const dotenv = require('dotenv')
//const { timeStamp } = require("console")

dotenv.config();
connectDB();

const app = express()

app.use(express.json())

app.use('/uploads', express.static(path.join(__dirname,'uploads')))


app.get('/health', (req,res) =>{
    res.json({status:'ok', timestamp: new Date().toISOString()});

})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>{
    console.log(`The server is running on port ${PORT}`)
})

module.exports = app