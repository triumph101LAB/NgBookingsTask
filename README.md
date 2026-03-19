# Ngbookings Backend Assessment

A backend REST API for a room booking system built with Node.js, Express, and MongoDB.

---

## What This Project Does

This API allows users to register, log in, browse rooms, make bookings, upload images, and view booking statistics. It was built as part of a technical assessment for Ngbookings.

---

## Tech Stack

- **Node.js + Express 4** — server and routing
- **MongoDB + Mongoose** — database
- **bcryptjs** — password hashing
- **jsonwebtoken** — authentication
- **Multer** — image uploads
- **dotenv** — environment config

---

## Getting Started

### Requirements
- Node.js installed on your machine
- MongoDB running locally or a MongoDB Atlas connection string

### Setup

```bash
# 1. Clone the repo
git clone <your-github-url>
cd ngbookings-assessment

# 2. Install dependencies
npm install

# 3. Create a .env file in the root folder
touch .env
```

Add this to your `.env` file:

```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/ngbookings
JWT_SECRET=your_secret_key_here
```

```bash
# 4. Seed the database with rooms
npm run seed

# 5. Start the server
npm run dev
```

The server will be running at `http://localhost:5000`

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the server with auto-restart on file changes |
| `npm start` | Starts the server normally |
| `npm run seed` | Adds sample rooms to the database |

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Create a new account |
| POST | `/auth/login` | Log in and get a token |

**Register example:**
```json
{
  "name": "Triumph",
  "email": "triumph@gmail.com",
  "password": "yourpassword"
}
```

**Login example:**
```json
{
  "email": "triumph@gmail.com",
  "password": "yourpassword"
}
```

---

### Bookings
All booking endpoints require a JWT token in the request header.

```
Authorization: Bearer <your_token>
```

| Method | Endpoint | Description |
|---|---|---|
| POST | `/bookings/book-room` | Book a room |
| GET | `/bookings` | Get all bookings |
| GET | `/bookings?status=confirmed` | Filter bookings by status |


**Book a room — request body:**
```json
{ "userId":"<users_id>"  ,
  "roomId": "<room_id_from_seed>"
}
```

---

### Image Upload
| Method | Endpoint | Description |
|---|---|---|
| POST | `/upload-image` | Upload a room image |

Send as `form-data` with the field name set to `image`.

**Response:**
```json
{
  "url": "/uploads/1710845234123-room.jpg"
}
```

---

### Stats
| Method | Endpoint | Description |
|---|---|---|
| GET | `/stats/bookings-per-room` | Total bookings per room |

**Response:**
```json
[
  { "room": "Room A", "totalBookings": 3 },
  { "room": "Room B", "totalBookings": 1 }
]
```

---

### Health Check
| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Confirm the server is running |

---

## Task 1 — Code Review

### The Original Code

```js
app.post("/book-room", async (req, res) => {
  const userId = req.body.userId;
  const roomId = req.body.roomId;
  const room = await Room.findById(roomId);
  if (room.available == true) {
    const booking = new Booking({ user: userId, room: roomId });
    await booking.save();
    room.available = false;
    await room.save();
    res.send("Booking successful");
  } else {
    res.send("Room not available");
  }
});
```

### Problems Found

**1. No error handling**
There is no try/catch block. If anything goes wrong — a database
error, a network issue, an invalid ID — the server crashes completely
and the client gets no response. Every async operation needs error
handling.

**2. No input validation**
The code uses `userId` and `roomId` directly from the request body
without checking if they actually exist. Sending an empty body would
crash the server immediately.

**3. Race condition — double booking is possible**
The code checks availability and updates it in two separate steps.
If two users hit the endpoint at the exact same time, both requests
see the room as available, both create a booking, and the room ends
up double-booked. The fix is to use a single atomic database operation
that reads and writes at the same time.

**4. Loose equality check**
`room.available == true` uses loose equality which can match unexpected
values due to JavaScript's type coercion. `===` should always be used
instead.

**5. No null check on the room**
If the room ID does not exist in the database, `Room.findById()` returns
`null`. The next line then tries to read `null.available` and throws a
TypeError that crashes the server.

**6. Wrong HTTP status codes**
Both success and error responses use the default 200 status. "Room not
available" should return 409 (Conflict). A successfully created booking
should return 201 (Created). Correct status codes matter for clients
and monitoring tools.

**7. No authentication**
Anyone who knows the URL can book a room without being logged in.
There is no check that the request comes from a real authenticated user.

### How the Refactored Code Fixes Everything

```js
const bookRoom = async (req, res) => {
  try {
    const { roomId } = req.body;
    const userId = req.user.userId; // from JWT — fix 7

    if (!roomId) {
      return res.status(400).json({ error: 'roomId is required' }); // fix 2
    }

    // single atomic operation — fixes the race condition (fix 3)
    // also fixes loose equality (fix 4) and null check (fix 5)
    const room = await Room.findOneAndUpdate(
      { _id: roomId, available: true },
      { available: false },
      { new: true }
    );

    if (!room) {
      return res.status(409).json({                // fix 6
        error: 'Room is not available or does not exist'
      });
    }

    const booking = await Booking.create({
      user: userId,
      room: roomId,
      status: 'confirmed'
    });

    return res.status(201).json({                  // fix 6
      message: 'Booking successful',
      booking
    });

  } catch (error) {                                // fix 1
    console.error('bookRoom error:', error.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
```

---

## Project Structure

```
ngbookings-assessment/
├── app.js                        
├── seed.js                       
├── config/
│   └── db.js                     
├── controllers/
│   ├── auth.controller.js        
│   ├── booking.controller.js     
│   ├── upload.controller.js      
│   └── stats.controller.js       
├── middleware/
│   ├── auth.js                   
│   └── upload.js                 
├── models/
│   ├── User.js                   
│   ├── Room.js                   
│   └── Booking.js                
├── routes/
│   ├── auth.routes.js            
│   ├── booking.routes.js         
│   ├── upload.routes.js          
│   └── stats.routes.js           
├── uploads/                      
├── .env                          
├── .gitignore                    
└── README.md                     
```

---

## Assumptions

- **Authentication** was not explicitly required by the assessment but
  was added because booking operations should always be tied to a
  real authenticated user. The `userId` is read from the JWT token
  rather than the request body to prevent users from booking on
  behalf of others.

- **Room availability** — the current implementation marks a room as
  unavailable once booked. The assessment did not define occupancy
  rules explicitly. In a production system this would be extended to
  support date-range availability so the same room could accept
  multiple bookings on different dates.

- **Room schema** contains only `name` and `available` since the
  assessment did not specify additional fields. It can easily be
  extended with price, description, capacity and images.

- **The uploads folder** is created automatically when the server
  starts if it does not already exist — so the project works out
  of the box on any machine without manual setup.

- **Passwords** are hashed with bcryptjs before being stored.
  Plain text passwords are never saved to the database.