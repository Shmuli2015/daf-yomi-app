#!/usr/bin/env bash
set -euo pipefail

PREFETCH_DIR="${RUNNER_TEMP:-/tmp}/foojay-prefetch"
PLUGIN_VERSION="${FOOJAY_PLUGIN_VERSION:-1.0.0}"

mkdir -p "$PREFETCH_DIR"
cat > "$PREFETCH_DIR/settings.gradle.kts" <<EOF
pluginManagement {
  repositories {
    gradlePluginPortal()
    google()
    mavenCentral()
  }
}

plugins {
  id("org.gradle.toolchains.foojay-resolver-convention") version "${PLUGIN_VERSION}"
}

rootProject.name = "foojay-prefetch"
EOF

if ! command -v gradle >/dev/null 2>&1; then
  echo "gradle is required to prefetch the Foojay plugin"
  exit 1
fi

for attempt in 1 2 3 4 5; do
  if (cd "$PREFETCH_DIR" && gradle help --no-daemon -q); then
    echo "Prefetched Foojay Gradle plugin ${PLUGIN_VERSION}"
    exit 0
  fi
  if [ "$attempt" -eq 5 ]; then
    echo "Failed to prefetch Foojay Gradle plugin ${PLUGIN_VERSION}"
    exit 1
  fi
  sleep $((attempt * 10))
done
