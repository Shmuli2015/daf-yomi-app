#!/usr/bin/env bash
set -euo pipefail

PROFILE="${1:?EAS build profile is required}"
ARTIFACT_GLOB="${2:?Artifact glob is required}"
MAX_ATTEMPTS="${EAS_BUILD_MAX_ATTEMPTS:-4}"

for attempt in $(seq 1 "$MAX_ATTEMPTS"); do
  if npx --yes eas-cli@16.32.0 build --platform android --profile "$PROFILE" --local --non-interactive; then
    exit 0
  fi
  if [ "$attempt" -eq "$MAX_ATTEMPTS" ]; then
    exit 1
  fi
  delay=$((attempt * 20))
  echo "Build ${PROFILE} attempt ${attempt} failed; retrying in ${delay}s..."
  rm -f ./${ARTIFACT_GLOB}
  sleep "$delay"
done
