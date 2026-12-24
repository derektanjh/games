{
const SKY=['#7fd0e8','#ffb27a'],LAND=['#4b9f3a','#c9702f'],TRIM=['#1d6fb8','#e2434f'],LEN=45;
const PTS={mango:1,rambutan:1,mangosteen:2},{disc,oval,box,line}=Art;
let P,left,wave,drops,bg;const T2=Math.PI*2;
const lane=()=>K.H/2-12; // travel from canopy to edge
const add=(i,k,x,v)=>drops.push({i,k,x,d:7,v,a:K.rnd(-.4,.4),s:K.rnd(-2,2),r:k==='durian'?6.6:5});
function scene(){bg=document.createElement('canvas');bg.width=100*K.px;bg.height=K.H*K.px;const c=bg.getContext('2d');c.scale(K.px,K.px);
  const rich=1,m0=K.H/2;for(const i of[0,1]){c.save();if(i){c.translate(100,K.H);c.rotate(Math.PI)}const m=m0;
    c.fillStyle=i?Art.lin(c,0,m,0,K.H,0,'#6d5a78',.35,'#d98a6a',.7,'#f7c98a',1,'#f3b56a'):Art.lin(c,0,m,0,K.H,0,'#3f7fb0',.4,'#86b9d6',.75,'#d5e6e6',1,'#e4ead0');c.fillRect(0,m,100,m);
    for(let n=0;n<26;n++){const x=Art.R(100),y=m+m*Art.R(.3,.62);Art.blur(c,x,y,Art.R(5,15),i?'255,214,170':'255,255,255',Art.R(.12,.4))}
    // blurred hills, then trees, then grass
    for(let l=0;l<3;l++){c.fillStyle=i?['#9a6a62','#6d4a3a','#3f3a1c'][l]:['#7fa6a6','#4f8060','#2f6030'][l];c.beginPath();c.moveTo(0,K.H);for(let x=0;x<=100;x+=2)c.lineTo(x,K.H-m*(.3-l*.075)-Math.sin(x*.07+l*2+i)*3.4-Math.sin(x*.19+l)*1.2);c.lineTo(100,K.H);c.fill();if(l)for(let n=0;n<24;n++)Art.blur(c,Art.R(100),K.H-m*(.3-l*.075)-Art.R(-2,3),Art.R(2,5),i?'64,54,24':l>1?'38,82,36':'70,120,80',.8)}
    c.fillStyle=Art.lin(c,0,K.H-15,0,K.H,0,i?'#6d6a2a':'#5f9038',1,i?'#2f3212':'#234a18');c.fillRect(0,K.H-14,100,14);for(let n=0;n<620;n++){const x=Art.R(100),y=K.H-Art.R(-1,13.5),h=Art.R(1.2,3.2);line(c,Art.R()<.45?(i?'#c4b053':'#a3cf5a'):(i?'#3a3d16':'#1f4a18'),.2,x,y,x+Art.R(-.8,.8),y-h)}
    c.restore();continue;c.fillStyle=SKY[i];c.fillRect(0,m,100,m);
    c.fillStyle='#ffffff30';for(const[x,y,r]of[[18,.42,7],[27,.4,9],[37,.43,6],[72,.6,8],[82,.58,6]])disc(c,x,m+m*y,r,'#ffffff30');
    oval(c,20,K.H,52,m*.32,0,LAND[i]+'99');oval(c,85,K.H+3,56,m*.28,0,LAND[i]+'cc');c.fillStyle=LAND[i];c.fillRect(0,K.H-13,100,13);
    for(let x=3;x<100;x+=9)line(c,'#ffffff40',.8,x,K.H-5,x+1.4,K.H-8,x+2.8,K.H-5);c.restore()}
  // canopy
  const m=K.H/2;for(const[f,o,n]of[['#0f4a24',9.5,12],['#1c6b33',6,12],['#2f8d43',2.5,13]])for(let i=0;i<=n;i++)for(const s of[-1,1])disc(c,i/n*104-2,m+s*o*(.75+.25*Math.sin(i*2.3+s)),6.4,f);
  for(let n=0;n<1500;n++){const u=n/1500,x=Art.R(-2,102),s=Art.R()<.5?-1:1,d=(1-u*.55)*(11.5+Math.sin(x*.33+s)*2.2+Math.sin(x*.9)*1.1)*Math.sqrt(Art.R()),y=m+s*d,l=u*.75+Art.R(.3)-(s*d)*.012,a=Art.R(T2),L=Art.R(1.5,2.6);c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#0a240e44';c.beginPath();c.ellipse(.2,.35,L,L*.36,0,0,T2);c.fill();c.fillStyle=`rgb(${30+l*92|0},${64+l*98|0},${24+l*34|0})`;c.beginPath();c.moveTo(-L,0);c.quadraticCurveTo(0,-L*.52,L,0);c.quadraticCurveTo(0,L*.52,-L,0);c.fill();c.strokeStyle='#dcebA855';c.lineWidth=.12;c.beginPath();c.moveTo(-L,0);c.lineTo(L,0);c.stroke();c.restore()}
}
K.run({title:'Durian Drop',how:'Slide your basket to catch falling fruit. Durians cost 2 points and knock you silly. Catch 5 in a row to send one to the other side. 45 seconds.',keys:'Mangosteen is worth 2. Keyboard: left and right arrows, and A and D.',
size(){scene()},
reset(){P=[0,1].map(i=>({i,x:50,tx:50,n:0,run:0,daze:0,mood:0,mt:0,sq:0,pops:[]}));left=LEN;wave=.2;drops=[];
  if(K.state==='menu')for(const i of[0,1]){add(i,'mango',22,0);add(i,'durian',78,0);drops.forEach(d=>d.d=lane()*.42)}},
move(i,x){P[i].tx=x},
tick(dt){
  const was=Math.ceil(left);left-=dt;if(Math.ceil(left)<was&&left<5)K.tone(700,.08,.1,'triangle');const h=1-left/LEN;
  if((wave-=dt)<0){wave=K.rnd(.5,.78)-h*.26;const r=Math.random(),k=r<.27+h*.1?'durian':r<.55?'mango':r<.87?'rambutan':'mangosteen',x=K.rnd(9,91),v=lane()*(.5+h*.4)*K.rnd(.88,1.12);add(0,k,x,v);add(1,k,x,v)} // same drops for both sides
  for(const p of P){
    p.daze-=dt;p.sq=Math.max(0,p.sq-dt*5);if((p.mt-=dt)<0)p.mood=0;p.pops=p.pops.filter(o=>(o.t-=dt)>0);
    // p.x is measured from each player's own left
    let want=p.i?100-p.tx:p.tx,cap=230;const kx=K.dir(p.i)[0];if(kx){want=p.x+kx*30;p.k=1}else if(p.k){p.k=0;p.tx=p.i?100-p.x:p.x;want=p.x}
    if(p.i&&K.bot){cap=62;want=p.x;let best=-1;for(const d of drops)if(d.i===1&&d.k!=='durian'&&d.d>best&&Math.abs(d.x-p.x)/62<(lane()-d.d)/d.v+.15){best=d.d;want=d.x}for(const d of drops)if(d.i===1&&d.k==='durian'&&d.d>lane()*.6&&Math.abs(d.x-p.x)<15&&Math.random()<.93)want=p.x+(d.x>p.x?-20:20)}
    want=K.clamp(want,11,89);if(p.daze<=0)p.x+=K.clamp((want-p.x)*Math.min(1,dt*20),-cap*dt,cap*dt);
  }
  for(const d of drops){d.d+=d.v*dt;d.a+=d.s*dt;const p=P[d.i],e=lane()-9;if(!d.hit&&d.d>e&&d.d<e+8&&Math.abs(d.x-p.x)<(d.k==='durian'?11.5:14)){d.hit=1;const X=d.i?100-d.x:d.x,Y=d.i?K.H/2-e:K.H/2+e;
      if(d.k==='durian'){p.n=Math.max(0,p.n-2);p.run=0;p.daze=.9;p.mood=-1;p.mt=1.2;p.pops.push({x:p.x,t:.9,s:'-2',c:'#c4161f'});K.shake=.7;K.buzz([40,30,40]);K.tone(150,.35,.22,'triangle',60);K.burst(X,Y,20,['#94b02a','#5d7a14','#ffe07a'],70)}
      else{const v=PTS[d.k];p.n+=v;p.run++;p.sq=1;p.mood=1;p.mt=.5;p.pops.push({x:p.x,t:.7,s:'+'+v,c:'#fff8ee'});K.tone(520+p.run*60,.12,.12,'triangle');K.burst(X,Y,7,['#ffc02e','#fff8ee','#ff7d6b'],40);
        if(p.run===5){p.run=0;const o=1-p.i;add(o,'durian',K.clamp(P[o].x+K.rnd(-8,8),9,91),lane()*.75);const t=['',''];t[p.i]='Durian sent!';t[o]='Incoming!';K.cry(t[0],t[1],'#ffe07a',.8);K.tune([880,660],.08)}}}
    else if(!d.hit&&d.d>lane()+1){d.hit=1;if(d.k!=='durian')p.run=0}}
  drops=drops.filter(d=>!d.hit);
  if(left<=0){left=0;const[a,b]=P;K.cry('Time!','Time!','#ffd95c',1.6);K.finish(a.n===b.n?-1:a.n>b.n?0:1,`${K.name(0)} caught ${a.n}, ${K.name(1)} caught ${b.n}.`)}
},
paint(g){
  const m=K.H/2;g.drawImage(bg,0,0,100,K.H);
  for(const i of[0,1]){const p=P[i];if(K.state!=='menu'){K.say(i,p.n+'',30,50,m*.55,'#ffffff80');K.say(i,Math.ceil(left)+'',9,10,m*.55,left<6&&left%1>.5?'#c4161f':'#ffffffd0')}
    g.save();if(i){g.translate(100,K.H);g.rotate(Math.PI)}
    for(const d of drops)if(d.i===i){const e=Math.min(1,d.d/14);g.save();g.translate(d.x,m+d.d);g.rotate(d.a);g.scale(e,e);Art.fruit(g,d.k,d.r);g.restore()}
    for(let n=0;n<5;n++)disc(g,38+n*6,K.H-3,1.7,n<p.run?'#ffc02e':'#00000040');
    Art.blur(g,p.x,K.H-9,13,'0,0,0',.45);g.save();g.translate(p.x,K.H-19);if(p.daze>0)g.rotate(Math.sin(K.time*30)*.1);g.scale(1+p.sq*.12,1-p.sq*.14);Art.basket(g,12.5,TRIM[i],p.mood);g.restore();
    if(p.daze>0)for(let n=0;n<4;n++){const a=K.time*6+n*1.57;g.save();g.translate(p.x+Math.cos(a)*12,K.H-28+Math.sin(a)*3);g.rotate(a);box(g,-1.5,-1.5,3,3,.6,'#ffe07a');g.restore()}
    g.restore();for(const o of p.pops)K.say(i,o.s,9,o.x,30+(1-o.t)*14,o.c)}
}});
}
