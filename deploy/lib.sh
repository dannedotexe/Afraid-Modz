# Gemeinsame Teile von install.sh und auto-deploy.sh. Fasst nur den pm2-Prozess "afraid-modz" an.
NAME=afraid-modz; DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; LOG="$DIR/bot.log"
STATE="$HOME/.local/state/afraid-modz"; mkdir -p "$STATE"
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"
export PATH="$PATH:/usr/local/bin:$HOME/.local/bin:$HOME/.npm-global/bin"

pakete() { npm install --omit=dev --no-package-lock --no-fund --no-audit --loglevel=error; }
# Startet den Bot neu und wartet, bis er wirklich online ist.
starten() {
  pm2 delete "$NAME" >/dev/null 2>&1 || true
  : > "$LOG"
  pm2 start "$DIR/index.js" --name "$NAME" --cwd "$DIR" --restart-delay 5000 --max-restarts 10 --output "$LOG" --error "$LOG" >/dev/null
  for _ in $(seq 1 30); do sleep 1; grep -qE 'ist online|TOKEN_FALSCH|INTENTS_FEHLEN|Kein Token' "$LOG" && break; done
  grep -q 'ist online' "$LOG" && pm2 save >/dev/null
}
