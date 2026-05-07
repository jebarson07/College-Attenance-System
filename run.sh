#!/usr/bin/env bash
set -euo pipefail

# Run backend (use packaged jar if available, otherwise spring-boot:run)
if [ -f backend/target/student-attendance-system-2.0.0.jar ]; then
  echo "Starting backend from jar..."
  nohup java -jar backend/target/student-attendance-system-2.0.0.jar > backend.log 2>&1 &
  echo "Backend PID: $!"
else
  echo "Jar not found, running backend with Maven..."
  (cd backend && nohup mvn -DskipTests spring-boot:run > ../backend.log 2>&1 &) 
  echo "Backend started with Maven (check backend.log)"
fi

# Start frontend (Vite)
if [ -d frontend ]; then
  echo "Starting frontend (Vite)..."
  (cd frontend && nohup npm run dev -- --host > ../frontend.log 2>&1 &) 
  echo "Frontend started (check frontend.log)"
else
  echo "Frontend directory not found"
fi

echo "Done. Check backend.log and frontend.log for output."