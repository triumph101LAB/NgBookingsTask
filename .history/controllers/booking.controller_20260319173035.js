const Booking = require('../models/bookings')
const Room = require('../models/rooms')
const User = require('../models/users')
const bookRoom = async (req,res) =>{
    try {
        const {roomId} = req.body;
        const userId = req.body.userId

        if(!userId || !roomId) {
            return res.status(400).json({
               error:'userId and roomId are required' 
            });
        }
        const room  = await Room.findOneAndUpdate(
            {_id:roomId, available:true},
            {available:false}, // the updating the available status
            {new:true}
        )
        if(!room){
            return res.status(409).json({
                error:'Room is not available or does not exist'
            })
        }
        const booking = await Booking.create({
            user:userId,
            room:roomId,
            status:'confirmed'
        })

        return res.status(201).json({
            message:'Booking successful',
            booking
        })
    }catch(error){
        console.error('bookRoom error:', error.message)
        return res.status(500).json({
            error:'Internal server error'
        })
    }    
} 

const getBookings = async (req,res) =>{
    try{
        const filter = {}
        if(req.query.status){
            filter.status = req.query.status;
        }
        const bookings = await Booking.find(filter)
        .populate('user','name email')
        
        .sort({createdAt: -1})

        return res.status(200).json(bookings)
    }catch(error){
        console.error('getBookings error', error.message);
        return res.status(500).json({erro:'Internal Server Error'})
    }
}

const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email')
      .populate('room', 'name price');

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    return res.status(200).json(booking);

  } catch (error) {
    console.error('getBookingById error:', error.message);
    return res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
};

module.exports = {bookRoom,getBookings,getBookingById}
