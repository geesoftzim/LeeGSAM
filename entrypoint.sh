#!/bin/sh
# Replace the placeholder API URL baked in at build time with the real one at runtime.
# Clients set:  docker run -e NEXT_PUBLIC_API_BASE_URL=https://their-server:44356 ...
#http://192.168.10.127:3000/
ACTUAL="${NEXT_PUBLIC_API_BASE_URL:-http://localhost:5010}"

echo "Starting FMW Dashboards — API: $ACTUAL"

# Replace the compile-time placeholder
find /app/.next -type f -name "*.js" \
  -exec sed -i "s|__NEXT_PUBLIC_API_BASE_URL_PLACEHOLDER__|$ACTUAL|g" {} \;

# Also replace any previously baked-in URL (safety net for older builds)
find /app/.next -type f -name "*.js" \
  -exec sed -i "s|https://your-api-server:44356|$ACTUAL|g" {} \;
find /app/.next -type f -name "*.js" \
  -exec sed -i "s|https://localhost:44356|$ACTUAL|g" {} \;

exec node server.js
