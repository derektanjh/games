{
const COL=['#1f62dd','#ff7f1f'],DARK=['#123f98','#c25204'],R=6.6,C=2.5,TRAY=9,LEN=40;
let wall,wc,trim,own,cols,rows,rl,left,can,canIn,cnt;
const {disc,box,line}=Art;
const mk=()=>{const k=document.createElement('canvas');k.width=100*K.px;k.height=K.H*K.px;const c=k.getContext('2d');c.scale(K.px,K.px);return[k,c]};
let plaster;
function house(){ // shutters and mouldings, drawn once over the paint
  const[pk,pc]=mk();plaster=pk;pc.fillStyle='#e9dfcc';pc.fillRect(0,0,100,K.H);for(let i=0;i<90;i++)Art.blur(pc,Art.R(100),Art.R(K.H),Art.R(4,16),Art.R()<.5?'120,100,74':'255,250,238',Art.R(.05,.2));Art.grain(pc,0,0,100,K.H,.32,.3);for(let i=0;i<9;i++){pc.strokeStyle='#6d5c4655';pc.lineWidth=.16;pc.beginPath();let x=Art.R(100),y=Art.R(K.H);for(let n=0;n<14;n++){pc.lineTo(x,y);x+=Art.R(-2.4,2.4);y+=Art.R(.6,3)}pc.stroke()}
  const[k,c]=mk();trim=k;c.lineCap='round';Art.grain(c,0,0,100,K.H,.1,.3,'source-over');
  for(const far of[0,1]){c.save();if(far){c.translate(100,K.H);c.rotate(Math.PI)}c.translate(0,K.H/2);
    const h=K.H/2-TRAY,y=h*.2,b=h*.8;
    for(const x of[20,50,80]){
      // a real timber window: frame, shadow, louvred shutters, brass knobs
      Art.blur(c,x+1.5,(y+b)/2+2,15,'0,0,0',.3);box(c,x-11.4,b-.3,22.8,2.2,.3,Art.lin(c,0,b,0,b+2.2,0,'#fbf6ea',1,'#a99d88'));c.fillStyle='#0004';c.fillRect(x-11,b+1.9,22,.7);
      const arch=(e,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(x-10-e,b);c.lineTo(x-10-e,y+10);c.arc(x,y+10,10+e,Math.PI,0);c.lineTo(x+10+e,b);c.fill()};arch(1.2,Art.lin(c,x-11,0,x+11,0,0,'#fffaf0',1,'#b9ad98'));arch(.1,'#1d2b30');
      c.save();c.beginPath();c.arc(x,y+10,9.3,Math.PI,0);c.clip();c.fillStyle=Art.lin(c,x-9,y,x+9,y+10,0,'#9fc3c9',.5,'#4f7780',1,'#26434b');c.fillRect(x-10,y,20,10);for(let i=1;i<5;i++)Art.line(c,'#efe7d6',.55,x,y+10,x-Math.cos(i*.628)*10,y+10-Math.sin(i*.628)*10);Art.oval(c,x,y+10,3,3,0,'#efe7d6');c.restore();
      for(const s of[-1,1]){const X=s<0?x-9.7:x+.2;box(c,X,y+10.6,9.5,b-y-11,.3,Art.lin(c,X,0,X+9.5,0,0,'#2f6f62',.5,'#23594e',1,'#163f37'));for(let q=y+12;q<b-2.4;q+=1.5){box(c,X+1.1,q,7.3,1.15,.15,Art.lin(c,0,q,0,q+1.15,0,'#5fa593',.55,'#2b675a',1,'#0d2b25'))}Art.disc(c,s<0?x-1:x+1,(y+b)/2+5,.5,'#d9b25a')}
      if(0){c.fillStyle='#ffffff40';c.beginPath();c.moveTo(x-10,b);c.lineTo(x-10,y+10);c.arc(x,y+10,10,Math.PI,0);c.lineTo(x+10,b);c.fill();
      c.strokeStyle='#27304655';c.lineWidth=.8;c.stroke();c.beginPath();c.moveTo(x-10,y+10);c.lineTo(x+10,y+10);c.moveTo(x,y+10);c.lineTo(x,b);for(let i=1;i<4;i++){c.moveTo(x,y+10);c.lineTo(x-Math.cos(i*.785)*10,y+10-Math.sin(i*.785)*10)}c.stroke();
      c.strokeStyle='#27304633';c.lineWidth=.6;c.beginPath();for(let q=y+14;q<b-1;q+=3){c.moveTo(x-8,q);c.lineTo(x-2,q);c.moveTo(x+2,q);c.lineTo(x+8,q)}c.stroke();
      c.strokeStyle='#27304655';c.lineWidth=1.3;c.beginPath();c.moveTo(x-12,b+1.5);c.lineTo(x+12,b+1.5);c.stroke();}
    }
    for(const x of[4,35,65,96])for(let i=0;i<4;i++)disc(c,x,y+14+i*5,1,'#27304640');
    c.restore()}
  c.strokeStyle='#27304640';c.lineWidth=.8;c.setLineDash([3,3]);c.beginPath();c.moveTo(0,K.H/2);c.lineTo(100,K.H/2);c.stroke();
}
function dab(i,x0,y0,x1,y1,r){
  wc.strokeStyle=COL[i];wc.lineWidth=r*2;wc.lineCap='round';wc.beginPath();wc.moveTo(x0,y0);wc.lineTo(x1,y1+.01);wc.stroke();
  const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/1.5)||1;
  for(let s=1;s<=n;s++){const x=x0+(x1-x0)*s/n,y=y0+(y1-y0)*s/n;
    for(let a=Math.max(0,(x-r)/C|0);a<=Math.min(cols-1,(x+r)/C|0);a++)for(let b=Math.max(0,(y-r)/C|0);b<=Math.min(rows-1,(y+r)/C|0);b++)
      if(((a+.5)*C-x)**2+((b+.5)*C-y)**2<r*r){const o=b*cols+a,w=own[o];if(w===i+1)continue;if(w)cnt[w-1]--;own[o]=i+1;cnt[i]++}}
}
const repaint=()=>{for(let b=0;b<rows;b++)for(let a=0;a<cols;a++){const w=own[b*cols+a];if(w){wc.fillStyle=COL[w-1];wc.fillRect(a*C-.1,b*C-.1,C+.2,C+.2)}}};
const trayY=i=>i?TRAY/2:K.H-TRAY/2,pct=i=>cnt[i]/own.length*100;
function bot(p){
  if(p.fill<.08)p.go=1;if(p.go){p.tx=p.x;p.ty=trayY(1);if(p.fill>.95)p.go=0;return}
  if(can&&!p.goal2){p.goal2=[can.x,can.y]}if(!can)p.goal2=null;
  if(p.goal2){[p.tx,p.ty]=p.goal2;return}
  if(!p.aim||Math.hypot(p.aim[0]-p.x,p.aim[1]-p.y)<3){let best=-1e9;for(let n=0;n<14;n++){const x=K.rnd(4,96),y=K.rnd(TRAY,K.H-TRAY),w=own[(y/C|0)*cols+(x/C|0)],s=(w===2?-60:w===1?12:0)-Math.hypot(x-p.x,y-p.y);if(s>best){best=s;p.aim=[x,y]}}}
  [p.tx,p.ty]=p.aim;
}
K.run({title:'Paint the Wall',how:'Drag your roller to cover the wall, and paint right over the other colour. When you run dry, dip into the tray at your edge. Most wall in 40 seconds wins.',keys:'Grab the paint tin for a giant splash. Keyboard: arrows and W A S D.',
size(){[wall,wc]=mk();house();if(own){const oc=cols,or=rows,old=own;cols=40;rows=Math.ceil(K.H/C);own=new Uint8Array(cols*rows);cnt=[0,0];for(let b=0;b<rows;b++)for(let a=0;a<cols;a++){const w=old[Math.min(or-1,b*or/rows|0)*oc+a];own[b*cols+a]=w;if(w)cnt[w-1]++}repaint();for(const p of rl||[]){p.y=p.ty=K.clamp(p.y,2,K.H-2)}can=null}},
reset(){cols=40;rows=Math.ceil(K.H/C);own=new Uint8Array(cols*rows);cnt=[0,0];[wall,wc]=mk();left=LEN;can=null;canIn=6;
  rl=[0,1].map(i=>({i,x:50,y:i?K.H*.16:K.H*.84,tx:50,ty:i?K.H*.16:K.H*.84,fill:1,a:0,dry:0}));
  if(K.state==='menu'){dab(0,14,K.H*.95,60,K.H*.86,R);dab(0,60,K.H*.86,88,K.H*.95,R);dab(1,16,K.H*.06,50,K.H*.14,R);dab(1,50,K.H*.14,86,K.H*.05,R)}},
who(x,y){const f=[0,1].filter(i=>![...K.held.values()].includes(i));if(f.length<2)return f[0]??0;const d=rl.map(p=>Math.hypot(p.x-x,p.y-y));return d[0]<=d[1]?0:1},
move(i,x,y,touch){const p=rl[i];p.tx=x;p.ty=y+(touch?(i?6:-6):0)},
tick(dt){
  const was=Math.ceil(left);left-=dt;if(Math.ceil(left)<was&&left<5)K.tone(700,.08,.1,'triangle');
  for(const p of rl){
    if(p.i&&K.bot)bot(p);const[kx,ky]=K.dir(p.i);if(kx||ky){p.tx=p.x+kx*20;p.ty=p.y+ky*20;p.k=1}else if(p.k){p.k=0;p.tx=p.x;p.ty=p.y}
    let dx=K.clamp(p.tx,3,97)-p.x,dy=K.clamp(p.ty,2,K.H-2)-p.y,l=Math.hypot(dx,dy),m=Math.min(l*Math.min(1,dt*22),(p.i&&K.bot?78:150)*dt);if(l>.01){dx*=m/l;dy*=m/l}else dx=dy=0;
    const ox=p.x,oy=p.y;p.x+=dx;p.y+=dy;p.a+=(K.clamp(dx/dt*.004,-.4,.4)-p.a)*Math.min(1,dt*10);p.dry-=dt;
    if(Math.abs(p.y-trayY(p.i))<TRAY*.75){if(p.fill<1){const b=p.fill;p.fill=Math.min(1,p.fill+dt*2.6);if((b*5|0)<(p.fill*5|0))K.tone(300+p.fill*300,.08,.07)}}
    if(m>.05){if(p.fill>0){dab(p.i,ox,oy,p.x,p.y,R);p.fill-=m/330;if(p.fill<=0){p.fill=0;p.dry=1;K.tone(200,.2,.1,'triangle',120)}}}
    if(can&&can.age>.2&&Math.hypot(p.x-can.x,p.y-can.y)<R+5){const{x,y}=can;can=null;canIn=K.rnd(6,9);dab(p.i,x,y,x,y,17);for(let n=0;n<12;n++){const a=n/12*7+K.rnd(-.2,.2),d=K.rnd(18,25);dab(p.i,x+Math.cos(a)*14,y+Math.sin(a)*14,x+Math.cos(a)*d,y+Math.sin(a)*d,K.rnd(1.2,3))}
      K.burst(x,y,30,[COL[p.i],DARK[p.i],'#fff'],90);K.shake=.8;K.buzz(30);K.tone(160,.3,.2,'triangle',60);p.fill=1;K.cry(p.i?'':'Splash!',p.i?'Splash!':'','#fff8ee',.7)}
  }
  if(can)can.age+=dt;else if((canIn-=dt)<0)can={x:K.rnd(14,86),y:K.H/2+K.rnd(-K.H*.12,K.H*.12),age:0};
  if(left<=0){left=0;const a=pct(0),b=pct(1),t=Math.abs(a-b)<.05;K.cry('Brushes down!','Brushes down!','#ffd95c',1.6);K.finish(t?-1:a>b?0:1,`${K.name(0)} covered ${a.toFixed(1)}%, ${K.name(1)} covered ${b.toFixed(1)}%.`)}
},
paint(g){
  g.drawImage(plaster,0,0,100,K.H);g.globalAlpha=.22;g.drawImage(wall,.35,.6,100,K.H);g.globalAlpha=.96;g.drawImage(wall,0,0,100,K.H);g.globalAlpha=1;g.drawImage(trim,0,0,100,K.H);
  for(const i of[0,1]){g.save();if(i){g.translate(100,K.H);g.rotate(Math.PI)}g.translate(0,K.H-TRAY);
    g.fillStyle='#0003';g.fillRect(0,-1.2,100,1.2);g.fillStyle=Art.lin(g,0,0,0,TRAY,0,'#f4f7f9',.2,'#b9c2c9',1,'#6f7a82');g.fillRect(0,0,100,TRAY);box(g,3,1.4,94,TRAY-2.4,1.6,'#4a535a');box(g,3.4,1.9,93.2,TRAY-3.2,1.4,Art.lin(g,0,1.9,0,TRAY-1.3,0,DARK[i],.35,COL[i],1,COL[i]));g.globalAlpha=.55;Art.oval(g,24+Math.sin(K.time*1.3)*3,4,15,.5,0,'#fff');Art.oval(g,70+Math.sin(K.time*.9)*3,5.6,9,.35,0,'#fff');g.globalAlpha=1;g.restore();
    if(K.state!=='menu'){K.say(i,Math.ceil(left)+'',11,12,TRAY+9,left<6&&left%1>.5?'#e0243c':'#273046cc');K.say(i,pct(i).toFixed(0)+'%',11,85,TRAY+9,'#273046cc')}}
  if(can){const e=Math.min(1,can.age*4);g.save();g.translate(can.x,can.y+Math.sin(K.time*4)*.6);g.scale(e,e);Art.bucket(g,6.5);g.restore()}
  if(rl)for(const p of rl){g.save();g.translate(p.x,p.y);g.rotate((p.i?Math.PI:0)+p.a+(p.dry>0?Math.sin(K.time*50)*.12:0));Art.roller(g,R,COL[p.i],DARK[p.i],p.fill);g.restore();
    if(p.fill<=0&&K.state==='play')K.say(p.i,'Dip!',7,p.i?100-p.x:p.x,(p.i?p.y:K.H-p.y)+9,'#e0243c')}
}});
}
