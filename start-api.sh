#!/bin/bash

MODE="$1"

echo "================================="
echo " Server start mode: $MODE"
echo "================================="

cd server || {
  echo "❌ Failed to enter server directory"
  exit 1
}

case "$MODE" in
  dev)
    echo "▶ Starting server in DEV mode..."
    npm run dev
    ;;
  prod)
    echo "▶ Starting server in PROD mode..."
    npm run start
    ;;
  *)
    echo "❌ Invalid mode"
    echo "Usage: ./run.sh [dev|prod]"
    exit 1
    ;;
esac
