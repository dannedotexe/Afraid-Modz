#!/usr/bin/env bash
# Ersteinrichtung auf der VM, kann gefahrlos nochmal gestartet werden:
#   cd ~ && git clone https://github.com/dannedotexe/Afraid-Modz.git && bash Afraid-Modz/deploy/install.sh
set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
ende() { printf '\n\033[31m%s\033[0m\n' "$1"; exit 1; }
cd "$DIR"
command -v node >/dev/null && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 18 ] || ende "Auf der VM fehlt Node.js 18 oder neuer."
command -v pm2 >/dev/null || ende "Auf der VM fehlt pm2."
exec 9>"$STATE/lock"; flock -w 120 9 || ende "Es läuft gerade ein Update. Versuch es in einer Minute nochmal."
# Token und Daten einer früheren ZIP-Installation übernehmen
for f in .env daten.json; do [ -f "$DIR/$f" ] || { [ -f "$HOME/afraid-modz-bot/$f" ] && cp -p "$HOME/afraid-modz-bot/$f" "$DIR/$f"; } || true; done
echo "> Pakete werden installiert ..."; pakete 9>&-
ok=0
for _ in 1 2 3; do
  if [ ! -s .env ]; then
    printf '\n\033[33mBot-Token einfügen und Enter drücken. Man sieht dabei nichts, das ist normal.\033[0m\n'
    read -rsp "Token: " T </dev/tty; echo
    (umask 077; printf 'TOKEN=%s\n' "$(tr -d '[:space:]' <<< "$T")" > .env); unset T
  fi
  chmod 600 .env
  echo "> Bot wird gestartet ..."
  if starten 9>&-; then ok=1; break; fi
  cat "$LOG"
  grep -q TOKEN_FALSCH "$LOG" || { pm2 stop "$NAME" >/dev/null 2>&1 || true; ende "Der Bot startet noch nicht, der Grund steht oben. Danach dieselbe Zeile nochmal einfügen."; }
  rm -f .env; pm2 delete "$NAME" >/dev/null 2>&1 || true
done
[ $ok = 1 ] || ende "Dreimal falscher Token. Setz ihn im Developer Portal zurück und starte neu."
git rev-parse HEAD > "$STATE/commit"
echo "> Automatische Updates werden eingeschaltet ..."
sudo tee /etc/systemd/system/afraid-autodeploy.service >/dev/null <<U
[Unit]
Description=Afraid Modz Bot von GitHub aktualisieren
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
User=$(id -un)
WorkingDirectory=$DIR
ExecStart=/usr/bin/bash $DIR/deploy/auto-deploy.sh
KillMode=process
U
sudo tee /etc/systemd/system/afraid-autodeploy.timer >/dev/null <<'U'
[Unit]
Description=Jede Minute nach einer neuen Version vom Afraid Modz Bot schauen

[Timer]
OnBootSec=2min
OnUnitActiveSec=1min
Unit=afraid-autodeploy.service

[Install]
WantedBy=timers.target
U
sudo systemctl daemon-reload
sudo systemctl enable --now afraid-autodeploy.timer >/dev/null 2>&1 || ende "Der Bot läuft, aber die automatischen Updates gingen nicht an."
sudo systemctl start afraid-autodeploy.service || true
cat "$LOG"
printf '\n\033[32mFertig! Der Bot läuft dauerhaft und holt sich neue Versionen von selbst.\033[0m\n'
