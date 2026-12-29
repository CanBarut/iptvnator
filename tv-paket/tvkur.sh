# .21'de kalir; geri almak: networksetup -setdhcp Wi-Fi
S=~/tizen-studio/tools/sdb; T=~/tizen-studio/tools/ide/bin/tizen; TV=192.168.1.2:26101; cd /private/tmp/claude-501/s/801623181756/scratchpad
lim() { perl -e 'alarm shift; exec @ARGV' "$@"; }
if ! ifconfig en0 | grep -q 'inet 192.168.1.21 '; then
  ping -c 1 -t 2 192.168.1.21 >/dev/null 2>&1 && { echo '.21 dolu'; exit 1; }
  networksetup -setmanualwithdhcprouter Wi-Fi 192.168.1.21; for i in $(seq 15); do sleep 1; nc -z -G 2 192.168.1.2 26101 2>/dev/null && break; done; $S kill-server >/dev/null 2>&1; fi
lim 15 $S connect $TV | tail -1; $S devices | grep -q "$TV.*device" || { echo 'TV baglanmadi'; exit 1; }
[ "$1" = kur ] && lim 60 $T install -n IPTVnatorT.TV.wgt -s $TV -- $PWD/iptvnator/dist/tv-tizen-package 2>&1 | grep -iE 'success|fail|error'
$S -s $TV shell 0 kill IPTVnatorT.TV >/dev/null; sleep 1
P=$(lim 15 $S -s $TV shell 0 debug IPTVnatorT.TV | grep -oE 'port: *[0-9]+' | grep -oE '[0-9]+'); [ -z "$P" ] && { echo 'hata ayiklama acilmadi'; exit 1; }
$S -s $TV forward tcp:9333 tcp:$P; sleep 3; lim 45 /opt/homebrew/opt/node@24/bin/node cdp.mjs
