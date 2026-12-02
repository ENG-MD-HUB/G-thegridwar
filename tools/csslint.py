#!/usr/bin/env python3
"""Clean src/css safely:
 1. drop declarations that a later rule with the *same selector* (same @media) always overrides
 2. drop selectors whose classes/ids never appear in the page or the scripts
Cascade order is preserved, so the look does not change. Prints a report."""
import os,re,sys,tinycss2
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSSD=os.path.join(R,'src/css')
files=sorted(f for f in os.listdir(CSSD) if f.endswith('.css'))
usage=open(os.path.join(R,'src/index.html')).read()+''.join(open(os.path.join(R,'src/js',f)).read() for f in os.listdir(os.path.join(R,'src/js')))
def norm(sel):return re.sub(r'\s+',' ',sel.strip())
def alive(sel):
    for tok in re.findall(r'([.#])(-?[_a-zA-Z][\w-]*)',re.sub(r'\[[^\]]*\]|:not\([^)]*\)','',sel)):
        name=tok[1]
        if tok[0]=='#':
            if not re.search(r"""id=["']%s["']|["']%s["']|#%s\b"""%(name,name,name),usage):return False
        else:
            if not re.search(r'(?<![\w-])%s(?![\w-])'%re.escape(name),usage):return False
    return True
# parse all files into a flat list of (file, media, selector-list, decls) keeping order
items=[]
def walk(nodes,f,media):
    for n in nodes:
        if n.type=='qualified-rule':
            sel=tinycss2.serialize(n.prelude).strip()
            decls=[d for d in tinycss2.parse_declaration_list(n.content,skip_comments=True,skip_whitespace=True) if d.type=='declaration']
            items.append({'f':f,'m':media,'sel':sel,'d':decls})
        elif n.type=='at-rule':
            if n.lower_at_keyword in('media','supports'):
                items.append({'f':f,'m':media,'open':'@'+n.lower_at_keyword+' '+tinycss2.serialize(n.prelude).strip()})
                walk(tinycss2.parse_rule_list(n.content,skip_comments=True,skip_whitespace=True),f,media+(tinycss2.serialize(n.prelude).strip(),))
                items.append({'f':f,'m':media,'close':1})
            else:items.append({'f':f,'m':media,'raw':tinycss2.serialize([n])})
        elif n.type=='comment':items.append({'f':f,'m':media,'raw':'/*'+n.value+'*/'})
for f in files:
    walk(tinycss2.parse_stylesheet(open(os.path.join(CSSD,f)).read(),skip_comments=False,skip_whitespace=True),f,())
removed_d=removed_s=0
# 2) dead selectors
for it in items:
    if 'sel' in it:
        parts=[p for p in it['sel'].split(',')]
        keep=[p for p in parts if alive(p)]
        removed_s+=len(parts)-len(keep);it['sel']=','.join(keep)
# 1) overridden declarations (same normalized selector list, same media)
last={}
for idx in range(len(items)-1,-1,-1):
    it=items[idx]
    if 'sel' not in it or not it['sel']:continue
    key=(it['m'],norm(it['sel']))
    seen=last.setdefault(key,{})
    nd=[]
    for d in reversed(it['d']):
        p=d.lower_name;imp=d.important
        if p in seen and (seen[p] or not imp):removed_d+=1;continue
        seen[p]=seen.get(p,False) or imp;nd.append(d)
    it['d']=list(reversed(nd))
# write back
out={f:'' for f in files};depth={}
for it in items:
    f=it['f']
    if 'open' in it:out[f]+=it['open']+'{\n'
    elif 'close' in it:out[f]+='}\n'
    elif 'raw' in it:out[f]+=it['raw']+'\n'
    elif it['sel'] and it['d']:
        body=';'.join(d.lower_name+':'+tinycss2.serialize(d.value).strip()+(' !important' if d.important else '') for d in it['d'])
        out[f]+=('  ' if it['m'] else '')+norm(it['sel'])+'{'+body+'}\n'
    else:removed_s+=0
for f in files:
    txt=re.sub(r'@media[^{]*\{\n\}\n','',out[f])
    open(os.path.join(CSSD,f),'w').write(txt)
print('removed declarations:',removed_d,' dead selectors:',removed_s)
