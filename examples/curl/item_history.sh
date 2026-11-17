#!/usr/bin/env bash
# Price History of Any Item ID – cURL example
# Usage: WALTRACK_API_KEY=your-key bash item_history.sh
set -euo pipefail

curl -sS --fail-with-body -G "https://www.waltrack.dev/api/v1/history" \
  -H "Authorization: Bearer ${WALTRACK_API_KEY}" \
  --data-urlencode item_id=17835006350 \
  --data-urlencode marketplace=com \
  --data-urlencode days=90
