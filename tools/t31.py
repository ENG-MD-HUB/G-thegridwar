import sys,time,json;sys.path.insert(0,'/tmp/gwt')
from common import *
Q='?srv=ws://127.0.0.1:8787&debug=1'
def hk(n):
    o=[]
    for q in range(-n,n+1):
        for r in range(-n,n+1):
            if abs(q+r)<=n:
                for t in range(3):o.append(f"{q},{r},{t}")
    return o
small=[k for k in hk(1)][:15]
init="localStorage.setItem('gw_boards',JSON.stringify([{id:'u:tiny',name:'Tiny',keys:%s}]))"%json.dumps(small)
names=['Saud','Fahd','Nora','Ali']
with sync_playwright() as p:
    b=launch(p);P=[]
    for i in range(4):
        c=b.new_context(viewport={'width':390,'height':844});pg=page(b,ctx=c);pg.add_init_script(init);pg.goto(BASE+Q);P.append(pg)
    P[0].wait_for_timeout(3500)
    for pg,n in zip(P,names):pg.click('#mOnline');pg.wait_for_timeout(300);pg.fill('#onName',n)
    A=P[0];A.click('#onCreate');A.wait_for_timeout(500);A.click('.gt[data-id="u:tiny"]');A.wait_for_timeout(600)
    A.locator('#rsTeam button').nth(1).click();A.wait_for_timeout(200);A.click('#rsGo');A.wait_for_timeout(1500)
    code=A.inner_text('#lbCode').strip();print('room',code)
    P[1].click('#onJoinT');P[1].fill('#joinCode',code);P[1].click('#onJoin');P[1].wait_for_timeout(1500)
    A.click('#lbReady');P[1].click('#lbReady');A.wait_for_timeout(800)
    print('2 joined, team: start-now visible?',A.is_visible('#lbStart'),'| note:',A.inner_text('#lbNote'))
    for pg in P[2:]:pg.click('#onJoinT');pg.fill('#joinCode',code);pg.click('#onJoin');pg.wait_for_timeout(1200)
    # leader of team B (seat1) picks violet(4); seat2 tries to pick -> refused
    P[1].click('#lbCols [data-i="4"]') if False else P[1].evaluate("document.querySelector('#lbCols [data-i=\"4\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
    P[1].wait_for_timeout(800)
    print('seat2 color row visible?',P[2].is_visible('#lbColRow'))
    print('A slots:',A.inner_text('#lbList').replace('\n',' | '))
    for pg in P[1:]:
        if not pg.evaluate("__gw.rList.find(x=>x.id===localStorage.getItem('gw_id')||false)"):pass
    for pg in P:
        if pg.inner_text('#lbReady').strip() in ('جاهز','Ready'):pg.click('#lbReady')
    A.wait_for_timeout(6000)
    print('team NET',[pg.evaluate("__gw.NET&&[__gw.NET.me,__gw.NET.team,__gw.pl.length,__gw.pl.map(p=>p.c).join(' ')]") for pg in P])
    def turn():
        for pg in P:
            try:
                if pg.evaluate("__gw.run&&__gw.NET&&__gw.cur===__gw.NET.me&&!__gw.busy"):
                    e=pg.evaluate("__gw.drawable(0)[0]");x,y=pg.evaluate(f"__gw.es({e})");pg.mouse.click(x,y)
            except Exception as ex: pass
    for i in range(120):
        turn();A.wait_for_timeout(500)
        if all(pg.evaluate("document.getElementById('winOv').classList.contains('show')") for pg in P):break
    print('all see win screen after',i,'| btn:',A.inner_text('#wAgain'))
    A.wait_for_timeout(2500)
    for pg in P:pg.click('#wAgain');pg.wait_for_timeout(300)
    print('back in lobby:',[pg.evaluate("document.getElementById('lobby').classList.contains('show')&&!__gw.run") for pg in P])
    for pg in P:pg.click('#lbReady')
    A.wait_for_timeout(6000)
    print('second match running:',[pg.evaluate("!!(__gw.run&&__gw.NET)") for pg in P])
    print('ERR',[e for pg in P for e in pg.errs if 'WebSocket' not in e][:6]);b.close()
