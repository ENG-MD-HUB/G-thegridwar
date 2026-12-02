/* ---------- background ---------- */
let bgT=0,bgW=0,bgH3=0;const DOTS=[],BGX={};
function buildBG(){const r=cfg.board==='cut'?R*2.2:R,w=r*SQ,W=app.screen.width*(cfg.board==='cut'?1:2.6),H=app.screen.height*(cfg.board==='cut'?1:2.6);bgW=w;bgH3=3*r;bgG.clear();
  if(bgSky.texture&&bgSky.texture!==PIXI.Texture.EMPTY)bgSky.texture.destroy(true);bgSky.texture=tex(g=>{const rg=g.createRadialGradient(W/2,H*.6,10,W/2,H*.6,Math.max(W,H)*.8);rg.addColorStop(0,'#1E3168');rg.addColorStop(.42,'#0D1C42');rg.addColorStop(1,'#050A18');g.fillStyle=rg;g.fillRect(0,0,W,H)},W,H);
  for(let row=-2;row*1.5*r<H+4*r;row++)for(let col=-2;col*w<W+3*w;col++){const x=col*w+(row&1?w/2:0),y=row*1.5*r,h=w/2;
    bgG.moveTo(x,y-r).lineTo(x+h,y-r/2).lineTo(x+h,y+r/2).lineTo(x,y+r).lineTo(x-h,y+r/2).lineTo(x-h,y-r/2).lineTo(x,y-r);if(cfg.board==='cut')bgG.moveTo(x,y).lineTo(x-h,y-r/2).moveTo(x,y).lineTo(x+h,y-r/2).moveTo(x,y).lineTo(x,y+r)}
  bgG.stroke({width:1,color:0xffffff,alpha:cfg.board==='cut'?.06:.09});
  if(!DOTS.length)for(let i=0;i<26;i++){const s=new PIXI.Sprite(GLOW);s.anchor.set(.5);s.blendMode='add';s.tint=0x78BEFF;const z=.15+Math.random()*.35;s.scale.set(z);bgC.addChild(s);DOTS.push({s,x:Math.random(),y:Math.random(),k:.3+Math.random()*.7,p:Math.random()*6})}
  if(!BGX.aur){BGX.aur=[0x2FD4C8,0x7A5CFF,0x2E7BFF].map(c=>{const s=new PIXI.Sprite(GLOW);s.anchor.set(.5);s.blendMode='add';s.tint=c;s.alpha=.16;bgC.addChild(s);return s});
    BGX.scan=new PIXI.Sprite(tex(g=>{const r=g.createLinearGradient(0,0,0,128);r.addColorStop(0,'rgba(120,200,255,0)');r.addColorStop(.85,'rgba(120,200,255,.45)');r.addColorStop(1,'rgba(220,245,255,.9)');g.fillStyle=r;g.fillRect(0,0,4,128)},4,128));BGX.scan.blendMode='add';bgC.addChild(BGX.scan);
    BGX.hex=[];for(let i=0;i<18;i++){const g=new PIXI.Graphics(),r=6+Math.random()*14;g.poly([0,-r,r*.87,-r/2,r*.87,r/2,0,r,-r*.87,r/2,-r*.87,-r/2]).stroke({width:1.3,color:0xffffff});bgC.addChild(g);BGX.hex.push({g,x:Math.random(),y:Math.random(),v:.02+Math.random()*.05,p:Math.random()*6})}}}

