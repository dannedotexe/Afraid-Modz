#!/usr/bin/env bash
# Läuft jede Minute per systemd-Timer: holt neue Versionen von GitHub und startet nur diesen Bot neu.
# Startet eine neue Version nicht, läuft die alte weiter, bis der nächste Push kommt.
set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
exec 9>"$STATE/lock"; flock -n 9 || exit 0
cd "$DIR"
git fetch --quiet origin main
neu="$(git rev-parse origin/main)"; alt="$(git rev-parse HEAD)"
[ "$neu" = "$(cat "$STATE/commit" 2>/dev/null || true)" ] && exit 0
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then echo "Abgebrochen: Auf der VM wurden Dateien von Hand geändert." >&2; exit 1; fi
git merge --quiet --ff-only "$neu"
if [ ! -d node_modules ] || ! git diff --quiet "$alt" "$neu" -- package.json; then pakete 9>&-; fi
if starten 9>&-; then echo "$neu" > "$STATE/commit"; echo "Afraid Modz aktualisiert auf ${neu:0:7}."; exit 0; fi
echo "Version ${neu:0:7} startet nicht, zurück auf ${alt:0:7}:" >&2; tail -n 15 "$LOG" >&2
git reset --quiet --hard "$alt"; pakete 9>&-; starten 9>&- || true
echo "$neu" > "$STATE/commit"; exit 1
