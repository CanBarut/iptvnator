# TV kopyasini PR kodundan yeniden kurar: diller + %95 + sol tus
cd /private/tmp/claude-501/s/801623181756/scratchpad/${1:-yenipr}
for x in apps/tv apps/tv-e2e libs/tv; do rsync -a --delete --exclude node_modules --exclude dist ../pralt/$x/ $x/; done
cp ../prsol/libs/tv/ui/src/focus.ts libs/tv/ui/src/focus.ts
python3 ../ceviri/uygula.py && npx tsc -p apps/tv/tsconfig.app.json --noEmit | head -5; npx vite build --config apps/tv/vite.config.ts 2>&1 | tail -1
