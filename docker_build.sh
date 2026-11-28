#!/usr/bin/env bash
set -euo pipefail

# Resolve the repository from this script so it works from any current directory.
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_ROOT"

usage() {
	echo "Usage: $0 [start|check|build|preview|stop|logs|status]" >&2
}

COMMAND="${1:-start}"
if [[ "$#" -gt 1 ]]; then
	usage
	exit 2
fi

case "$COMMAND" in
	start)
		docker compose --file compose.yaml up --detach --build
		echo "Site is running at http://localhost:4321"
		;;
	check)
		docker compose --file compose.yaml run --rm site \
			sh -c "pnpm install --frozen-lockfile && pnpm check"
		;;
	build)
		docker compose --file compose.yaml run --rm site \
			sh -c "pnpm install --frozen-lockfile && pnpm check && pnpm build"
		;;
	preview)
		docker compose --file compose.yaml run --rm --service-ports site \
			pnpm preview --host 0.0.0.0
		;;
	stop)
		docker compose --file compose.yaml down
		;;
	logs)
		docker compose --file compose.yaml logs --follow site
		;;
	status)
		docker compose --file compose.yaml ps
		;;
	*)
		usage
		exit 2
		;;
esac
