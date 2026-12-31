#!/usr/bin/env bash
# Läuft in der Oracle Cloud Shell: verbindet über die Bastion mit der VM und richtet dort den Bot ein.
#   bash <(curl -fsSL https://raw.githubusercontent.com/dannedotexe/Afraid-Modz/main/deploy/cloudshell.sh)
ROT=$'\e[31m'; GRUEN=$'\e[32m'; GELB=$'\e[33m'; AUS=$'\e[0m'
ende() { echo; echo "$ROT$1$AUS"; exit 1; }
mkdir -p -m 700 ~/.ssh
for k in ~/*.key; do [ -f "$k" ] && head -1 "$k" | grep -q 'PRIVATE KEY' && install -m 600 "$k" ~/.ssh/afraid-"$(basename "$k")" && chmod 600 "$k"; done
echo "Suche deine VMs ..."
NAMEN=(); IDS=(); COMPS=()
while IFS=$'\t' read -r id comp name; do [ -n "$id" ] && { IDS+=("$id"); COMPS+=("$comp"); NAMEN+=("$name"); }; done < <(oci search resource structured-search --query-text "query instance resources where lifecycleState = 'RUNNING'" 2>/dev/null | python3 -c 'import json,sys
try:
    for i in json.load(sys.stdin)["data"]["items"]: print(i["identifier"]+"\t"+i["compartment-id"]+"\t"+i["display-name"])
except Exception: pass')
[ ${#IDS[@]} -eq 0 ] && ende "Keine laufende VM gefunden. Läuft sie, und bist du in der Region Frankfurt?"
W=0
if [ ${#IDS[@]} -gt 1 ]; then for i in "${!IDS[@]}"; do echo "  $((i+1))) ${NAMEN[$i]}"; done; read -rp "Auf welche VM? Nummer: " n </dev/tty; [[ "$n" =~ ^[1-9]$ ]] || ende "Bitte eine Nummer eingeben."; W=$((n-1)); [ -n "${IDS[$W]}" ] || ende "Die Nummer gibt es nicht."; fi
ID="${IDS[$W]}"; NAME="${NAMEN[$W]}"; COMP="${COMPS[$W]}"
read -r PUB PRIV < <(oci compute instance list-vnics --instance-id "$ID" </dev/null 2>/dev/null | python3 -c 'import json,sys
try:
    v=json.load(sys.stdin)["data"][0]; print(v.get("public-ip") or "-", v["private-ip"])
except Exception: print("- -")')
echo "  Gefunden: $NAME"
O=(-o BatchMode=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=15 -o IdentitiesOnly=yes -o ServerAliveInterval=20)
KEY=""; Z=""
# 1) direkt mit hochgeladenem Schlüssel
if [ "$PUB" != "-" ]; then for k in ~/.ssh/afraid-*.key; do [ -f "$k" ] || continue
  if ssh "${O[@]}" -i "$k" "ubuntu@$PUB" 'echo VERBUNDEN' </dev/null 2>/dev/null | grep -q VERBUNDEN; then KEY="$k"; Z="ubuntu@$PUB"; break; fi; done; fi
# 2) über die Bastion
if [ -z "$KEY" ]; then
  echo "Verbinde über die Bastion (dauert bis zu 2 Minuten) ..."
  [ "$PRIV" = "-" ] && ende "Die private IP der VM wurde nicht gefunden."
  BK=~/.ssh/afraid_bastion; [ -f "$BK" ] || ssh-keygen -q -t rsa -b 3072 -N '' -C afraid-bastion -f "$BK" </dev/null
  B=""; for c in "$COMP" "$OCI_TENANCY"; do [ -z "$c" ] && continue; B=$(oci bastion bastion list -c "$c" --all --bastion-lifecycle-state ACTIVE </dev/null 2>/dev/null | python3 -c 'import json,sys
try: print(json.load(sys.stdin)["data"][0]["id"])
except Exception: pass'); [ -n "$B" ] && break; done
  [ -z "$B" ] && ende "Keine aktive Bastion gefunden. Schick mir einen Screenshot."
  A=$(oci bastion session create-managed-ssh --bastion-id "$B" --display-name afraid-modz --key-type PUB --ssh-public-key-file "$BK.pub" --session-ttl 3600 --target-resource-id "$ID" --target-os-username ubuntu --target-port 22 --target-private-ip "$PRIV" </dev/null 2>&1)
  SID=$(grep -oE 'ocid1\.bastionsession[A-Za-z0-9._-]+' <<< "$A" | head -1)
  [ -z "$SID" ] && { echo "$A" | tail -15; ende "Die Bastion-Sitzung konnte nicht erstellt werden. Schick mir einen Screenshot."; }
  for i in $(seq 1 40); do
    G=$(oci bastion session get --session-id "$SID" </dev/null 2>/dev/null); ST=$(python3 -c 'import json,sys
try: print(json.load(sys.stdin)["data"]["lifecycle-state"])
except Exception: print("?")' <<< "$G")
    [ "$ST" = ACTIVE ] && break; [[ "$ST" = FAILED || "$ST" = DELETED ]] && ende "Die Bastion-Sitzung ist fehlgeschlagen. Ist auf der VM das Bastion-Plugin an?"; printf .; sleep 5
  done; echo
  [ "$ST" = ACTIVE ] || ende "Die Bastion braucht zu lange. Starte einfach nochmal."
  H=$(grep -oE 'ocid1\.bastionsession[A-Za-z0-9._-]+@host\.bastion\.[A-Za-z0-9.-]+' <<< "$G" | head -1)
  [ -z "$H" ] && H="$SID@host.bastion.${OCI_REGION:-eu-frankfurt-1}.oci.oraclecloud.com"
  O+=(-o "ProxyCommand=ssh -i $BK -o BatchMode=yes -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new -W %h:%p -p 22 $H")
  for i in 1 2 3 4 5 6 7 8; do F=$(ssh "${O[@]}" -i "$BK" "ubuntu@$PRIV" 'echo VERBUNDEN' </dev/null 2>&1); grep -q VERBUNDEN <<< "$F" && { KEY="$BK"; Z="ubuntu@$PRIV"; break; }; printf .; sleep 5; done; echo
  [ -z "$KEY" ] && { echo "$F" | tail -5; ende "Über die Bastion komme ich nicht auf die VM. Schick mir einen Screenshot."; }
fi
echo "  $GRUEN✔ Verbunden mit $NAME$AUS"
# Auf der VM: Repo holen (oder auffrischen) und einrichten. Der Token wird erst dort abgefragt.
ssh -t "${O[@]}" -i "$KEY" "$Z" 'cd ~ && if [ -d Afraid-Modz/.git ]; then git -C Afraid-Modz pull -q --ff-only; else git clone -q https://github.com/dannedotexe/Afraid-Modz.git Afraid-Modz; fi && bash Afraid-Modz/deploy/install.sh' </dev/tty
