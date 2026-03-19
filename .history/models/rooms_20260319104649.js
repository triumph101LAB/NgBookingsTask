const mongoose = require('mongoose')

const roomSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    available:{
        type:Boolean,
        default:true,
    },
   
}, {timestamps:true})

module.exports = mongoose.model('Room',roomSchema);