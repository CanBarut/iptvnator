import re,sys
K=open(sys.path[0]+'/KEYS.txt').read().split('#PATTERNS\n'); keys=K[0].strip('\n').split('\n'); pats=K[1].strip().split('\n')
s=open(sys.argv[1]).read()
bad=0
a,b=s.split('#PATTERNS\n'); m={}
for l in a.strip('\n').split('\n'):
    k,_,v=l.partition('='); m[k]=v
p={}
for l in b.strip().split('\n'):
    k,v=re.split(r'(?<=\$)=',l,maxsplit=1); p[k]=v
for name,want,got in(('word',keys,m),('pattern',pats,p)):
    for k in want:
        if not got.get(k,'').strip(): print('missing',name,repr(k)); bad+=1
    for k in got:
        if k not in want: print('unknown',name,repr(k)); bad+=1
for k,v in p.items():
    n=re.compile(k).groups
    for x in re.findall(r'\{t?(\d)\}',v):
        if int(x)>n: print('bad group',k,v); bad+=1
for k,v in m.items():
    for c in '×→←↗♡♥✓⋯▷▶↺·↑…“”':
        if k.count(c)!=v.count(c) and c not in '·…“”': print('symbol',c,repr(k),repr(v)); bad+=1
print('OK' if not bad else f'{bad} problems', len(m), len(p))
