const express = require("express")
const http = require("http")
const socketIo = require("socket.io")
const cors = require("cors")

const app = express()
const server = http.createServer(app)
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
})

// Middleware
app.use(cors())
app.use(express.json())

// Store active rooms
const rooms = new Map()

// Socket.IO connection handling
io.on("connection", (socket) => {
  console.log("User connected:", socket.id)

  // Handle room joining
  socket.on("join-room", (roomCode) => {
    socket.join(roomCode)

    if (!rooms.has(roomCode)) {
      rooms.set(roomCode, {
        code: roomCode,
        devices: new Map(),
        isPlaying: false,
        currentTime: 0,
        lastSync: Date.now(),
      })
    }

    const room = rooms.get(roomCode)
    room.devices.set(socket.id, {
      id: socket.id,
      isHost: room.devices.size === 0,
      lastPing: Date.now(),
    })

    console.log(`User ${socket.id} joined room ${roomCode}`)
    socket.emit("room-joined", { roomCode, isHost: room.devices.get(socket.id).isHost })
    socket.to(roomCode).emit("user-joined", socket.id)
  })

  socket.on("hello-message", ({ roomCode, message }) => {
    console.log(`Hello message in room ${roomCode} from ${socket.id}: ${message}`)
    socket.to(roomCode).emit("hello-message", {
      from: socket.id,
      message: message,
    })
  })

  // Handle disconnection
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id)

    // Remove user from all rooms
    rooms.forEach((room, roomCode) => {
      if (room.devices.has(socket.id)) {
        room.devices.delete(socket.id)
        socket.to(roomCode).emit("user-left", socket.id)

        // Clean up empty rooms
        if (room.devices.size === 0) {
          rooms.delete(roomCode)
        }
      }
    })
  })
})

// Basic API routes
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() })
})

app.get("/api/rooms/:code", (req, res) => {
  const { code } = req.params
  const room = rooms.get(code)

  if (!room) {
    return res.status(404).json({ error: "Room not found" })
  }

  res.json({
    code: room.code,
    deviceCount: room.devices.size,
    isPlaying: room.isPlaying,
  })
})

const PORT = process.env.PORT || 3001
server.listen(PORT, () => {
  console.log(`BeatBridge server running on port ${PORT}`)
})
