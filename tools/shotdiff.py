#!/usr/bin/env python3
"""Compare two screenshot folders; print screens whose pixels differ (ignoring animated noise)."""
import sys,os
from PIL import Image,ImageChops
a,b=sys.argv[1],sys.argv[2];bad=0
for f in sorted(os.listdir(a)):
    if not f.endswith('.png') or f.startswith('sheet') or not os.path.exists(os.path.join(b,f)):continue
    A=Image.open(os.path.join(a,f)).convert('L');B=Image.open(os.path.join(b,f)).convert('L')
    if A.size!=B.size:print('SIZE',f);bad+=1;continue
    d=ImageChops.difference(A,B).point(lambda v:255 if v>40 else 0)
    n=sum(d.histogram()[255:]);pct=n/(A.size[0]*A.size[1])*100
    if pct>0.8:print('%-34s %.2f%%'%(f,pct));bad+=1
print('screens differing:',bad)
