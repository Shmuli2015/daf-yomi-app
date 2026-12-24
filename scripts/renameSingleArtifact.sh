#!/usr/bin/env bash
set -euo pipefail

PATTERN="${1:?Usage: renameSingleArtifact.sh <glob-pattern> <dest-filename>}"
DEST="${2:?Usage: renameSingleArtifact.sh <glob-pattern> <dest-filename>}"

shopt -s nullglob
files=(./${PATTERN})
if [ ${#files[@]} -ne 1 ]; then
  echo "::error::Expected exactly one file matching ${PATTERN} in repo root, found ${#files[@]}"
  printf '%s\n' "${files[@]}"
  exit 1
fi
mv "${files[0]}" "$DEST"
echo "Renamed to $DEST"
