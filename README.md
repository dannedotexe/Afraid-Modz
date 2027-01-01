# Afraid Modz Bot

Discord-Bot für den Afraid-Modz-Server (discord.js 14). Rollen, Kanäle, Texte und Preise stehen in `config.js`.

**Updates:** Jeder Push auf `main` ist nach etwa einer Minute live. Auf der VM schaut ein systemd-Timer jede Minute nach einer neuen Version und startet nur den pm2-Prozess `afraid-modz` neu. Startet die neue Version nicht, läuft die alte weiter.

**Einrichten (einmal, in der Oracle Cloud Shell):**

    bash <(curl -fsSL https://raw.githubusercontent.com/dannedotexe/Afraid-Modz/main/deploy/cloudshell.sh)

**Nachschauen, ob alles läuft (in der Oracle Cloud Shell):**

    bash <(curl -fsSL https://raw.githubusercontent.com/dannedotexe/Afraid-Modz/main/deploy/check.sh)

**Direkt auf der VM:** `pm2 logs afraid-modz` und `journalctl -u afraid-autodeploy -n 30`

Der Token liegt nur in `.env` auf der VM und gehört nie ins Repo.
