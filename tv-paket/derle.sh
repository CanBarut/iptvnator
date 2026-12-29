cd /private/tmp/claude-501/s/801623181756/scratchpad/iptvnator || exit 1; export PATH=/opt/homebrew/opt/node@24/bin:$PATH
npx vite build --config apps/tv/vite.config.ts > ../build.log 2>&1 || { tail -20 ../build.log; exit 1; }
node ../harf.cjs && node ../stage.mjs || exit 1
perl -e 'alarm 60; exec @ARGV' ~/tizen-studio/tools/ide/bin/tizen package -t wgt -s altyazi -- "$PWD/dist/tv-tizen-input" 2>&1 | grep 'Package File'
cp dist/tv-tizen-input/*.wgt dist/tv-tizen-package/IPTVnatorT.TV.wgt
