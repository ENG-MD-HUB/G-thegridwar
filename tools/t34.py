import sys,time,json;sys.path.insert(0,'/tmp/gwt')
from common import *
Q='?srv=ws://127.0.0.1:8787&debug=1'
with sync_playwright() as p:
    b=launch(p);P=[]
    for i in range(2):
        c=b.new_context(viewport={'width':390,'height':844});pg=page(b,ctx=c);pg.goto(BASE+Q);P.append(pg)
    A,B=P;A.wait_for_timeout(3500)
    for pg,n in zip(P,['Saud','Fahd']):pg.click('#mOnline');pg.wait_for_timeout(300);pg.fill('#onName',n)
    A.click('#onCreate');A.wait_for_timeout(500);A.click('#rsCar .ac[data-id=classic]');A.wait_for_timeout(600);A.click('#rsGo');A.wait_for_timeout(1500)
    code=A.inner_text('#lbCode').strip();B.fill('#joinCode',code);B.click('#onJoin');B.wait_for_timeout(1500)
    for pg in P:pg.click('#lbReady')
    A.wait_for_timeout(5500)
    def turn(pgs):
        for pg in pgs:
            try:
                if pg.evaluate("__gw.run&&__gw.NET&&__gw.cur===__gw.NET.me&&!__gw.busy"):
                    e=pg.evaluate("__gw.drawable(0)[0]");x,y=pg.evaluate(f"__gw.es({e})");pg.mouse.click(x,y)
            except Exception: pass
    for i in range(6):turn(P);A.wait_for_timeout(500)
    print('before drop',A.evaluate('JSON.stringify({run:__gw.run,net:!!__gw.NET,cur:__gw.cur,me:__gw.NET&&__gw.NET.me,host:__gw.NET&&__gw.NET.host,e:__gw.E.filter(e=>e.d).length})'))
    B.evaluate('__gwDrop(9000)');A.wait_for_timeout(3000)
    print('after drop',A.evaluate('JSON.stringify({run:__gw.run,net:!!__gw.NET,away:__gw.pl.map(p=>p.away),rl:__gw.rList.length})'))
    edges=lambda pg:pg.evaluate("__gw.E.filter(e=>e.d).length")
    e0=edges(A);t0=A.evaluate("document.getElementById('tNum').textContent")
    print('A wait panel:',A.is_visible('#waitBar'),'|',A.inner_text('#waitBar').replace('\n',' '))
    for i in range(6):turn([A]);A.wait_for_timeout(500)
    print('while away: A moves blocked',edges(A)==e0,'timer frozen',A.evaluate("document.getElementById('tNum').textContent")==t0)
    A.wait_for_timeout(9000)
    print('B back: panel hidden',not A.is_visible('#waitBar'),'game running',A.evaluate('__gw.run'))
    for i in range(6):turn(P);A.wait_for_timeout(500)
    print('play resumed',edges(A)>e0)
    B.evaluate('__gwDrop(60000)')
    for i in range(40):
        A.wait_for_timeout(1000)
        if A.evaluate("document.getElementById('winOv').classList.contains('show')"):break
    print('B gone too long -> A wins after',i,'s:',A.evaluate("document.getElementById('winOv').classList.contains('show')"),A.inner_text('#wName'))
    print('ERR',[e for pg in P for e in pg.errs if 'WebSocket' not in e][:5]);b.close()
