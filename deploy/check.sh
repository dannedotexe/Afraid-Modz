#!/usr/bin/env bash
# Zeigt in der Oracle Cloud Shell, wie es dem Bot auf der VM geht. Ändert nichts.
#   bash <(curl -fsSL https://raw.githubusercontent.com/dannedotexe/Afraid-Modz/main/deploy/check.sh)
T="$(mktemp)"; curl -fsSL https://raw.githubusercontent.com/dannedotexe/Afraid-Modz/main/deploy/cloudshell.sh | sed '$d' > "$T" || { echo "GitHub ist gerade nicht erreichbar."; exit 1; }
. "$T"; rm -f "$T" # verbindet nur, der letzte Befehl (Einrichten) fehlt hier
echo
ssh "${O[@]}" -i "$KEY" "$Z" 'bash -s' <<'VM'
. ~/Afraid-Modz/deploy/lib.sh 2>/dev/null; cd ~/Afraid-Modz
echo "===== VERSION ====="; git log -1 --format='%h %cd %s' --date=format:%d.%m.-%H:%M
echo "===== BOT ====="; pm2 jlist 2>/dev/null | python3 -c 'import json,sys,time
t=sys.stdin.read(); L=[p for p in json.loads(t[t.index("["):]) if p["name"]=="afraid-modz"]
print("LÄUFT NICHT" if not L else "")
for p in L: e=p["pm2_env"]; print("Status",e["status"],"| Neustarts",e["restart_time"],"| seit",round((time.time()*1000-e["pm_uptime"])/60000),"Minuten | RAM",round(p["monit"]["memory"]/1e6),"MB | CPU",p["monit"]["cpu"],"%")'
echo "===== VM ====="; uptime; free -m | sed -n 1,3p
echo "===== DISCORD ====="; curl -s -o /dev/null -m 15 -w 'Verbindung %{time_connect}s, gesamt %{time_total}s, Code %{http_code}\n' https://discord.com/api/v10/gateway
echo "===== UPDATES ====="; journalctl -u afraid-autodeploy -n 8 --no-pager -o cat 2>/dev/null | grep -v '^$' | tail -6
echo "===== LOG ====="; grep -v oauth2 bot.log | tail -n 25
VM
