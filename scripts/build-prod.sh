#!/usr/bin/env bash
# Production image build tuned for a ~1GB VPS: one BuildKit job at a time
# so yarn/node compile does not OOM-kill the running stack.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

export DOCKER_BUILDKIT=1
export COMPOSE_DOCKER_CLI_BUILD=1
# Cap concurrent build steps; default parallelism OOMs small hosts.
export BUILDKIT_MAX_PARALLELISM="${BUILDKIT_MAX_PARALLELISM:-1}"

log() {
	printf '[%s] %s\n' "$(date -u +'%Y-%m-%dT%H:%M:%SZ')" "$*"
}

log "free memory before build"
free -h || true

log "building with BUILDKIT_MAX_PARALLELISM=${BUILDKIT_MAX_PARALLELISM}"
docker compose -f docker-compose.prod.yml build "$@"

log "build done"
free -h || true
