import fs from 'fs';
const l=await (await fetch('http://127.0.0.1:9333/json')).json(); console.log('sayfa',l.map(x=>x.url).join(' '));
const ws=new WebSocket(l[0].webSocketDebuggerUrl||`ws://127.0.0.1:9333/devtools/page/${l[0].id}`);
let n=0;const w={};const call=(method,params={})=>new Promise(r=>{const id=++n;w[id]=r;ws.send(JSON.stringify({id,method,params}));setTimeout(()=>r({error:'zaman asimi '+method}),8000)});
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){w[d.id]?.(d);return}
 if(d.method==='Runtime.exceptionThrown'){const e=d.params.exceptionDetails;console.log('HATA',e.text,(e.exception?.description||'').slice(0,900),e.lineNumber,e.columnNumber)}
 if(d.method==='Runtime.consoleAPICalled')console.log('konsol',d.params.type,d.params.args.map(a=>a.value??a.description).join(' ').slice(0,400));
 if(d.method==='Log.entryAdded')console.log('log',d.params.entry.level,d.params.entry.text.slice(0,400))};
await new Promise((r,j)=>{ws.onopen=r;ws.onerror=()=>j(new Error('cdp baglanamadi'));setTimeout(()=>j(new Error('cdp zaman asimi')),8000)});
await call('Runtime.enable');await call('Log.enable');await call('Page.enable');await call('Page.reload',{ignoreCache:true});await new Promise(r=>setTimeout(r,7000));
const r=await call('Runtime.evaluate',{returnByValue:true,expression:`JSON.stringify({ua:navigator.userAgent,html:document.getElementById('app')&&document.getElementById('app').innerHTML.slice(0,700),stil:[].map.call(document.styleSheets,function(s){try{return s.cssRules.length}catch(e){return 'x'}}),styleEl:document.querySelectorAll('style').length,bg:getComputedStyle(document.body).backgroundColor,w:innerWidth,h:innerHeight,ac:typeof AbortController})`});
console.log('durum',r.result?.result?.value||JSON.stringify(r));
const s=await call('Page.captureScreenshot',{format:'png'});if(s.result?.data){fs.writeFileSync('tv.png',Buffer.from(s.result.data,'base64'));console.log('ekran goruntusu alindi')}
process.exit(0);
