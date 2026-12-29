const fs=require('fs'),path=require('path'),rq=require('module').createRequire(process.cwd()+'/package.json');
const rw=rq('regexpu-core');const f=fs.readdirSync('dist/apps/tv/assets').filter(x=>x.endsWith('.js')).map(x=>'dist/apps/tv/assets/'+x)[0];
let c=fs.readFileSync(f,'utf8');
const cls=rw('[\\p{L}]','u',{unicodePropertyEscapes:'transform'});           // [....]
if(!/^\[.*\]$/s.test(cls))throw new Error('beklenmeyen sinif '+cls.slice(0,40));
const esc=cls.slice(1,-1).replace(/[^\x20-\x7e]/gu,ch=>'\\u{'+ch.codePointAt(0).toString(16)+'}').replace(/\\/g,'\\\\');
let a=0,b=0;
c=c.replace(/\[\^\\\\p\{L\}/g,()=>(a++,'[^'+esc)).replace(/\\\\p\{L\}/g,()=>(b++,'['+esc+']'));
fs.writeFileSync(f,c);console.log('sinif ici',a,'tek basina',b,'kalan',(c.match(/\\p\{/g)||[]).length);
const L=new RegExp('^'+eval('`['+esc+']`')+'$','u');for(const [t,w] of [['ş',1],['İ',1],['ж',1],['5',0],[' ',0],['_',0]])if(L.test(t)!==!!w)throw new Error('harf testi '+t);console.log('harf testi tamam');
