#!/bin/bash
set -e

# Kestra reads secrets from base64-encoded SECRET_* variables. Encode them here
# so .env can hold plain values.
export SECRET_MEILI_MASTER_KEY="$(printf %s "$MEILI_MASTER_KEY" | base64 -w0)"
export SECRET_DATABASE_PASSWORD="$(printf %s "$POSTGRES_PASSWORD" | base64 -w0)"

# Kestra's own --flow-path runs before plugins are registered (as of 2.0.15) and
# drops any flow that uses one, so load the flows through the API instead. The
# container healthcheck waits for the marker file.
loaded=/tmp/flows-loaded
rm -f "$loaded"
load_flows() {
   until curl -fsS -o /dev/null http://localhost:8081/health 2>/dev/null; do sleep 2; done
   for flow in /app/flows/*.yml; do
      echo "---"
      cat "$flow"
   done > /tmp/flows.yml
   for _ in 1 2 3 4 5; do
      if curl -sS --fail-with-body -o /tmp/flows-response \
         -u "$KESTRA_USERNAME:$KESTRA_PASSWORD" \
         -H 'Content-Type: application/x-yaml' \
         --data-binary @/tmp/flows.yml \
         'http://localhost:8080/api/v1/main/flows/bulk?delete=false'; then
         touch "$loaded"
         echo "Flows loaded"
         return
      fi
      sleep 3
   done
   echo "Could not load flows: $(cat /tmp/flows-response)" >&2
}
load_flows &

exec /app/kestra "$@"
