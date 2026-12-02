#!/usr/bin/env python3
"""Screenshot every screen (Arabic + English) into an output folder for visual review / regression.
usage: python3 tools/shots.py OUTDIR   (game served at http://localhost:8766/index.html)"""
import sys,os,time,json;sys.path.insert(0,'/tmp/gwt')
from common import *
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
small=[f"{q},{r},{t}" for q in range(-1,2) for r in range(-1,2) if abs(q+r)<=1 for t in range(3)][:15]
init="localStorage.setItem('gw_boards',JSON.stringify([{id:'u:tiny',name:'Tiny',keys:%s},{id:'u:star',name:'Star map',keys:%s}]))"%(json.dumps(small),json.dumps([f"{q},{r},{t}" for q in range(-2,3) for r in range(-2,3) if abs(q+r)<=2 for t in range(3)]))
def shot(pg,name):pg.wait_for_timeout(450);pg.screenshot(path=f'{OUT}/{name}.png')
def show(pg,js):pg.evaluate(js);pg.wait_for_timeout(350)
def run(lang,b,w=390,h=844,suffix=''):
    c=b.new_context(viewport={'width':w,'height':h});pg=page(b,ctx=c);pg.add_init_script(init+";localStorage.setItem('shabaka2',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('shabaka2')||'{}'),{lang:'%s'})))"%lang)
    pg.goto(BASE);pg.wait_for_timeout(4200);L=lang+suffix
    shot(pg,f'{L}-01-home')
    pg.click('#mCpu');shot(pg,f'{L}-02-gametype')
    pg.click('.gt[data-id=classic]');shot(pg,f'{L}-03-setup')
    pg.locator('#teamOn button').nth(1).click();shot(pg,f'{L}-04-setup-team')
    pg.locator('#teamOn button').nth(0).click()
    show(pg,"['start','gtype'].forEach(i=>document.getElementById(i).classList.remove('show'));document.getElementById('home').classList.add('show')")
    pg.click('#mLocal');pg.wait_for_timeout(300);pg.click('.gt[data-id=fort]');shot(pg,f'{L}-05-setup-local')
    show(pg,"['start','gtype'].forEach(i=>document.getElementById(i).classList.remove('show'));document.getElementById('home').classList.add('show')")
    pg.click('#mOnline');shot(pg,f'{L}-06-online');pg.click('#onJoinT');shot(pg,f'{L}-07-online-join')
    pg.click('#onCreate');pg.wait_for_timeout(300);pg.click('.gt[data-id=classic]');shot(pg,f'{L}-08-roomset')
    show(pg,"['roomSet','gtype','online'].forEach(i=>document.getElementById(i).classList.remove('show'));document.getElementById('home').classList.add('show')")
    pg.click('#mBuild');shot(pg,f'{L}-09-studio')
    pg.locator('.stc[data-id] .del').first.click();shot(pg,f'{L}-10-confirm');pg.click('#cfmNo')
    pg.locator('.stc[data-id] .pv').nth(1).click();pg.wait_for_timeout(400);shot(pg,f'{L}-11-builder')
    pg.click('#bSave');pg.wait_for_timeout(800);shot(pg,f'{L}-12-map-created');pg.click('#bdOk');pg.wait_for_timeout(300)
    show(pg,"document.getElementById('studio').classList.remove('show');document.getElementById('home').classList.add('show')")
    pg.click('#homeSet')
    for t in ['scr','snd','ctl','acc']:
        pg.evaluate(f"document.querySelector('#setTabs [data-t={t}]').click()");shot(pg,f'{L}-13-settings-{t}')
    pg.locator('#settings .btn').first.click();pg.wait_for_timeout(300)
    pg.click('#helpBtn');shot(pg,f'{L}-14-help');pg.evaluate("[...document.querySelectorAll('#helpOv button')].pop().click()")
    pg.click('#aboutBtn');shot(pg,f'{L}-15-about');pg.evaluate("document.getElementById('aboutOv').classList.remove('show')")
    pg.click('#mCpu');pg.wait_for_timeout(300);pg.click('.gt[data-id=fort]');pg.wait_for_timeout(300);pg.locator('#start .btn').last.click();time.sleep(4.5);shot(pg,f'{L}-16-game')
    pg.click('#pauseBtn');shot(pg,f'{L}-17-pause')
    c.close()
    c=b.new_context(viewport={'width':w,'height':h});pg=page(b,ctx=c);pg.add_init_script(init+";localStorage.setItem('shabaka2',JSON.stringify({lang:'%s'}))"%lang)
    pg.goto(BASE+'?shape=u:tiny#demo')
    for i in range(60):
        time.sleep(1)
        if pg.evaluate("document.getElementById('winOv').classList.contains('show')"):break
    time.sleep(3);shot(pg,f'{L}-18-win');c.close()
with sync_playwright() as p:
    b=launch(p)
    for lang in (sys.argv[2:] or ['ar','en']):run(lang,b)
    run('ar',b,1280,800,'-desk')
    b.close()
print('done')
