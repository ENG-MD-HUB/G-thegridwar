import sys,time,json;sys.path.insert(0,'/tmp/gwt')
from common import *
Q='?srv=ws://127.0.0.1:8787&debug=1'
small=[f"{q},{r},{t}" for q in range(-1,2) for r in range(-1,2) if abs(q+r)<=1 for t in range(3)][:15]
init="localStorage.setItem('gw_boards',JSON.stringify([{id:'u:tiny',name:'Tiny',keys:%s}]))"%json.dumps(small)
with sync_playwright() as p:
    b=launch(p);P=[]
    for i in range(2):
        c=b.new_context(viewport={'width':390,'height':844});pg=page(b,ctx=c);pg.add_init_script(init);pg.goto(BASE+Q);P.append(pg)
    A,B=P;A.wait_for_timeout(3500)
    for pg,n in zip(P,['Saud','Fahd']):pg.click('#mOnline');pg.wait_for_timeout(300);pg.fill('#onName',n)
    A.click('#onCreate');A.wait_for_timeout(500);A.click('.gt[data-id="u:tiny"]');A.wait_for_timeout(600);A.click('#rsGo');A.wait_for_timeout(1500)
    code=A.inner_text('#lbCode').strip()
    B.click('#onJoinT');B.fill('#joinCode',code);B.click('#onJoin');B.wait_for_timeout(1500)
    st=lambda pg:pg.evaluate("__gw.E.map(e=>e.d?1:0).join('')+'|'+__gw.pl.map(p=>p.sc).join(',')")
    for rnd in range(3):
        for pg in P:pg.click('#lbReady')
        A.wait_for_timeout(5500)
        for i in range(120):
            for pg in P:
                try:
                    if pg.evaluate("__gw.run&&__gw.NET&&__gw.cur===__gw.NET.me&&!__gw.busy"):
                        e=pg.evaluate("__gw.drawable(0)[0]");x,y=pg.evaluate(f"__gw.es({e})");pg.mouse.click(x,y)
                except Exception: pass
            A.wait_for_timeout(450)
            if all(pg.evaluate("document.getElementById('winOv').classList.contains('show')") for pg in P):break
        print('match',rnd+1,'ended both:',i<119,'same final state:',st(A)==st(B),st(A).split('|')[1])
        A.wait_for_timeout(2500)
        for pg in P:pg.click('#wAgain');pg.wait_for_timeout(300)
        print('  back in lobby',[pg.evaluate("document.getElementById('lobby').classList.contains('show')") for pg in P])
    print('ERR',[e for pg in P for e in pg.errs if 'WebSocket' not in e][:6]);b.close()
