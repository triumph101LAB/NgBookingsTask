const Booking = require('../models/bookings')

const getBookingsPerRoom = async(req,res) =>{
    try{
        const result = await Booking.aggregate([{
            $group:{
                _id:'$room',
                totalBookings:{$sum:1}
            }
        },
        {
            $lookup:{
                from:'rooms',
                localField:'_id',
                foreignField:'_id',
                as:'roomDetails'
            }
        },
        {
            $unwind:'$roomDetails'
        },
        {
            $project:{
                _id:0,
                room:'$roomDetails.name',
                totalBookings:1
            }
        },
        {
            $sort:{totalBookings:-1}
        }

    ])
    return res.status(200).json(result)
    } catch(error){
        console.error('get Bookings error', error.message)
        return res.status(500).json({error:'Internal server error'})
    }
}
module.exports = {getBookingsPerRoom}