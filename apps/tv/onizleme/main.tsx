import { installRemote } from '@iptvnator/tv/ui';installRemote(()=>{},()=>true,()=>{});
import { render } from 'preact'; import { useRef, useState, useEffect } from 'preact/hooks';
import { NativePlayerView } from '../../../libs/tv/feature/src/native-player-view';
import '../src/tokens.css';import '../src/theme.css';import '../src/live-overlay.css';import '../src/up-next.css';import '../src/player-bar.css';import '../src/focus.css';
const ep=(n:number)=>({id:'e'+n,sourceId:'s',providerId:'e'+n,parentId:'p',kind:'episode',title:`Örnek Dizi (2026) - S01E0${n} - ${n}. Bölüm`,seriesTitle:'Örnek Dizi (2026)',season:1,episode:n,raw:{}}) as any;
const q=new URLSearchParams(location.search);const live=q.has('live');
function App(){const v=useRef<any>(null);const [,r]=useState(0);useEffect(()=>{const e=v.current;Object.defineProperties(e,{audioTracks:{value:[{language:'en',label:'',enabled:false},{language:'tu',label:'',enabled:true}]},currentTime:{value:1242},duration:{value:live?Infinity:3689},paused:{value:q.has('paused')}});r(1);setTimeout(()=>{r(2);setTimeout(()=>(document.querySelector(q.get('f')||'[data-focus=player-toggle]') as any)?.focus(),200)},100)},[]);
const cur=live?{...ep(2),kind:'live',title:'Örnek Kanal HD',seriesTitle:undefined,season:undefined}:ep(2);
const tv:any={playing:cur,fullscreen:true,error:'',data:{sources:[{id:'s',name:'Ev'}],positions:{},seriesAutoplay:true},progressSaveNotice:{message:''},player:{current:{seek(){},seekTo(x:number){(window as any).__seek=[...((window as any).__seek||[]),x]},toggle(){}}},isFavorite:()=>q.has('fav'),favorite(){},startOver(){},route:{view:'home'}};
const vod:any={next:live?undefined:ep(3),previous:live?undefined:ep(1),busy:false,failed:false,activating:false,playNext(){},playPrevious(){},retry(){}};
return <NativePlayerView tv={tv} video={v} controls={{visible:true,reveal(){}} as any} overlay={{panel:'',openChannels(){},openGrid(){},openGuide(){}} as any} seriesDetails={{busy:false,open(){}} as any} back={()=>{}} openPlaylist={()=>{}} vod={vod} previousChannel={{play(){},pending:false}}/>}
render(<App/>,document.getElementById('app')!);
