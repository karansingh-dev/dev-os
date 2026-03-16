#!/bin/bash

echo "================================="
echo " Starting Dev Os"
echo "================================="

# Function to handle cleanup on exit
cleanup() {
  echo "Stopping all processes..."
  kill $SERVER_PID $CLIENT_PID 2>/dev/null
  exit 0
}

# Trap signals to clean up
trap cleanup SIGINT SIGTERM

# Start server in background
echo "▶ Starting server..."
cd server && npm run dev &
SERVER_PID=$!
echo "Server started with PID: $SERVER_PID"

# Wait a moment for server to start
sleep 2

# Start client in background
echo "▶ Starting client..."
cd client && npm run dev &
CLIENT_PID=$!
echo "Client started with PID: $CLIENT_PID"

echo ""
echo "================================="
echo " 🎉 Both apps are running!"
echo "================================="
echo " Server: http://localhost:3001"
echo " Client: http://localhost:5173"
echo "================================="
echo " Press Ctrl+C to stop both"
echo ""

# Wait for both processes
wait
