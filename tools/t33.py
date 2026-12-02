import sys,time,json;sys.path.insert(0,'/tmp/gwt')
from common import *
Q='?srv=ws://127.0.0.1:8787&debug=1'
with sync_playwright() as p:
    b=launch(p);P=[]
    for i in range(2):
        c=b.new_context(viewport={'width':390,'height':844});pg=page(b,ctx=c);pg.goto(BASE+Q);P.append(pg)
    A,B=P;A.wait_for_timeout(3500)
    for pg,n in zip(P,['Saud','Fahd']):pg.click('#mOnline');pg.wait_for_timeout(300);pg.fill('#onName',n)
    A.click('#onCreate');A.wait_for_timeout(500);A.click('.gt[data-id=classic]');A.wait_for_timeout(600)
    A.locator('#rsN button').nth(2).click();A.wait_for_timeout(200)
    print('rsN sel',A.inner_text('#rsN .sel'),'team sel',A.inner_text('#rsTeam .sel'))
    A.click('#rsGo');A.wait_for_timeout(1500);code=A.inner_text('#lbCode').strip()
    print('room cfg host',A.evaluate("JSON.stringify(__gw.rList[0]&&__gw.rList[0].room)"))
    B.click('#onJoinT');B.fill('#joinCode',code);B.click('#onJoin');B.wait_for_timeout(1500)
    print('B sees room',B.evaluate("JSON.stringify(__gw.rList[0]&&__gw.rList[0].room)"))
    A.click('#lbReady');B.click('#lbReady');A.wait_for_timeout(14000)
    print('started with 2 of 4?',[pg.evaluate("!!__gw.run") for pg in P],'note',A.inner_text('#lbNote'))
    b.close()
