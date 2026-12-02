#!/usr/bin/env python3
"""Build the single-file game (index.html) from src/.
src/index.html is the page template; /*@CSS*/ and /*@JS*/ are replaced by the
files in src/css and src/js, concatenated in name order. Add a feature by adding
a numbered file in the right place (e.g. src/js/14-newmode.js)."""
import os,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cat=lambda d:''.join(open(os.path.join(R,d,f),encoding='utf-8').read() for f in sorted(os.listdir(os.path.join(R,d))) if f.endswith(('.css','.js')))
t=open(os.path.join(R,'src/index.html'),encoding='utf-8').read()
out=t.replace('/*@CSS*/',cat('src/css'),1).replace('/*@JS*/',cat('src/js'),1)
dst=sys.argv[1] if len(sys.argv)>1 else os.path.join(R,'index.html')
open(dst,'w',encoding='utf-8').write(out);print('built',dst,len(out),'bytes')
