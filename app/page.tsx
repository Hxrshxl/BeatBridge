"use client"

import { useState, useEffect } from "react"
import { io, type Socket } from "socket.io-client"

interface ConnectedDevice {
  id: string
  isHost: boolean
}

export default function HomePage() {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [roomCode, setRoomCode] = useState("")
  const [currentRoom, setCurrentRoom] = useState<string | null>(null)
  const [connectedDevices, setConnectedDevices] = useState<ConnectedDevice[]>([])
  const [messages, setMessages] = useState<string[]>([])
  const [messageInput, setMessageInput] = useState("")

  useEffect(() => {
    const newSocket = io("http://localhost:3001")
    setSocket(newSocket)

    newSocket.on("connect", () => {
      console.log("[v0] Connected to server:", newSocket.id)
      setIsConnected(true)
    })

    newSocket.on("disconnect", () => {
      console.log("[v0] Disconnected from server")
      setIsConnected(false)
    })

    newSocket.on("room-joined", ({ roomCode, isHost }) => {
      console.log("[v0] Joined room:", roomCode, "as host:", isHost)
      setCurrentRoom(roomCode)
      setConnectedDevices([{ id: newSocket.id!, isHost }])
    })

    newSocket.on("user-joined", (userId) => {
      console.log("[v0] User joined:", userId)
      setConnectedDevices((prev) => [...prev, { id: userId, isHost: false }])
      setMessages((prev) => [...prev, `Device ${userId.slice(-4)} joined the room`])
    })

    newSocket.on("user-left", (userId) => {
      console.log("[v0] User left:", userId)
      setConnectedDevices((prev) => prev.filter((device) => device.id !== userId))
      setMessages((prev) => [...prev, `Device ${userId.slice(-4)} left the room`])
    })

    newSocket.on("hello-message", ({ from, message }) => {
      console.log("[v0] Received hello message:", message, "from:", from)
      setMessages((prev) => [...prev, `${from.slice(-4)}: ${message}`])
    })

    return () => {
      newSocket.close()
    }
  }, [])

  const joinRoom = () => {
    if (socket && roomCode.trim()) {
      console.log("[v0] Joining room:", roomCode)
      socket.emit("join-room", roomCode.trim())
    }
  }

  const sendHelloMessage = () => {
    if (socket && currentRoom && messageInput.trim()) {
      console.log("[v0] Sending hello message:", messageInput)
      socket.emit("hello-message", {
        roomCode: currentRoom,
        message: messageInput.trim(),
      })
      setMessages((prev) => [...prev, `You: ${messageInput.trim()}`])
      setMessageInput("")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">BeatBridge</h1>

        <div className="mb-6 p-4 rounded-lg bg-white shadow">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`}></div>
            <span className="text-sm font-medium">
              {isConnected ? `Connected (${socket?.id?.slice(-4)})` : "Disconnected"}
            </span>
          </div>
        </div>

        {!currentRoom ? (
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h2 className="text-xl font-semibold mb-4">Join a Room</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                placeholder="Enter room code"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyPress={(e) => e.key === "Enter" && joinRoom()}
              />
              <button
                onClick={joinRoom}
                disabled={!isConnected || !roomCode.trim()}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-300"
              >
                Join
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold mb-4">Room: {currentRoom}</h2>
              <div className="mb-4">
                <h3 className="font-medium mb-2">Connected Devices ({connectedDevices.length})</h3>
                <div className="space-y-1">
                  {connectedDevices.map((device) => (
                    <div key={device.id} className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span>
                        Device {device.id.slice(-4)}
                        {device.isHost && <span className="text-blue-600 font-medium"> (Host)</span>}
                        {device.id === socket?.id && <span className="text-gray-600"> (You)</span>}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="font-medium mb-4">Hello World Messages</h3>
              <div className="mb-4 h-32 overflow-y-auto border border-gray-200 rounded p-3 bg-gray-50">
                {messages.length === 0 ? (
                  <p className="text-gray-500 text-sm">No messages yet...</p>
                ) : (
                  messages.map((message, index) => (
                    <div key={index} className="text-sm mb-1">
                      {message}
                    </div>
                  ))
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type a hello message..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onKeyPress={(e) => e.key === "Enter" && sendHelloMessage()}
                />
                <button
                  onClick={sendHelloMessage}
                  disabled={!messageInput.trim()}
                  className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-300"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
