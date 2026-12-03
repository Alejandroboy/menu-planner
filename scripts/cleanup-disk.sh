#!/usr/bin/env bash
# Safe periodic cleanup for the menu-planner VPS (Docker + logs).
# Intended for root cron, e.g. weekly Sunday 03:00:
#   0 3 * * 0 /root/menu-planner/scripts/cleanup-disk.sh >> /var/log/menu-planner-cleanup.log 2>&1
set -euo pipefail

log() {
	printf '[%s] %s\n' "$(date -u +'%Y-%m-%dT%H:%M:%SZ')" "$*"
}

log "cleanup start"
df -h /

if command -v docker >/dev/null 2>&1; then
	log "docker builder prune"
	docker builder prune -af

	log "docker image prune (dangling)"
	docker image prune -f

	log "truncate large container json logs (>50MB)"
	find /var/lib/docker/containers -type f -name '*-json.log' -size +50M \
		-exec truncate -s 0 {} \; 2>/dev/null || true
fi

if command -v journalctl >/dev/null 2>&1; then
	log "journalctl vacuum to 100M"
	journalctl --vacuum-size=100M
fi

if [[ -d /var/log/atop ]]; then
	log "remove old atop logs"
	find /var/log/atop -type f -name 'atop_*' -mtime +7 -delete 2>/dev/null || true
fi

if command -v apt-get >/dev/null 2>&1; then
	log "apt-get clean"
	apt-get clean
	rm -rf /var/cache/apt/archives/partial/*
fi

# Rotated / compressed system logs
find /var/log -type f \( -name '*.gz' -o -name '*.1' -o -name '*.old' \) -delete 2>/dev/null || true

log "cleanup done"
df -h /
