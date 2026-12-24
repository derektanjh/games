{
const COL=['#ffb81c','#d92f2b'],SL=['#1d8f83','#f4e2c4'],DK=['#0f5f57','#c9ac7f'],TO=5,BAD=['fishball','sausage','corn','okra'];
const {disc,box,line,oval}=Art;
let sc,it,age,gap,since,lock,arms,msg,botAt,smoke=[],res;
let bed;const scene=()=>{const k=document.createElement('canvas');k.width=100*K.px;k.height=K.H*K.px;const c=k.getContext('2d');c.scale(K.px,K.px);const m=K.H/2,GH=21;for(const i of[0,1]){c.save();if(i){c.translate(100,K.H);c.rotate(Math.PI)}Art.wood(c,0,m,100,m,i?'#7d3b2a':'#a06a33',i?'#2d0d07':'#4a2508',{pl:14});c.save();c.translate(50,m+(m+GH)/2+6);c.rotate(-.12);Art.leafbed(c,46,m*.3);c.restore();c.restore()}
  c.fillStyle='#0008';c.fillRect(0,m-GH-2,100,GH*2+5);c.fillStyle=Art.lin(c,0,m-GH,0,m+GH,0,'#8d8a86',.03,'#4a4745',.97,'#2b2927',1,'#6f6b67');c.fillRect(0,m-GH,100,GH*2);c.fillStyle='#0b0504';c.fillRect(0,m-GH+3.4,100,GH*2-6.8);
  c.save();c.beginPath();c.rect(0,m-GH+3.4,100,GH*2-6.8);c.clip();for(let i=0;i<150;i++){const x=Art.R(100),y=m+Art.R(-GH+3,GH-3),r=Art.R(2,4.6),n=6+(i%3);c.save();c.translate(x,y);c.rotate(Art.R(7));c.beginPath();for(let a=0;a<n;a++){const q=r*Art.R(.75,1.1);c.lineTo(Math.cos(a/n*7)*q,Math.sin(a/n*7)*q*.8)}c.closePath();const hot=Art.R();c.fillStyle=Art.rad(c,-r*.3,-r*.3,0,0,0,r*1.1,0,hot>.45?'#8a4a34':'#5a5450',.5,hot>.45?'#5a1d0c':'#2b2725',1,'#0c0706');c.fill();c.globalAlpha=.5;for(let q=0;q<3;q++)Art.blur(c,Art.R(-r,r)*.6,Art.R(-r,r)*.5,r*.4,'190,184,176',.5);c.globalAlpha=1;c.restore();if(hot>.35)Art.blur(c,x+r*.5,y+r*.5,r*Art.R(.6,1.3),hot>.7?'255,176,60':'255,84,20',.75)}c.restore();bed=k};
const next=()=>{since++;const good=since>1&&Math.random()<.24+since*.07;let k;do k=good?'satay':BAD[Math.random()*4|0];while(k===it&&!good);it=k;age=0;res=null;gap=k==='satay'?1.7:K.rnd(.55,1.15);botAt=K.bot?(k==='satay'?K.rnd(.36,.66):Math.random()<.07?K.rnd(.35,.5):9):9;K.tone(k==='satay'?520:500,.05,.07,'triangle')};
function hit(i){
  if(lock>0||!it)return;const good=it==='satay',by=good?i:1-i;lock=1.5;since=0;
  arms[i]={t:0,k:good?it:null};if(!good)arms[i].bad=1;sc[by]++;
  const t=['',''];if(good){t[i]=age.toFixed(2)+'s!';t[1-i]='Too slow';K.tune([660,880,1100],.06);K.burst(50,K.H/2,30,['#ffc02e','#ff7a2e','#fff8ee'],90)}
  else{t[i]='Not satay!';t[1-i]='Free point!';K.tone(220,.35,.2,'sawtooth',90)}
  K.shake=.8;K.buzz(good?30:[40,40,40]);K.cry(t[0],t[1],'#fff8ee',1.3);if(good)it=null;res=good?null:i;
}
K.run({taps:1,title:'Satay Duel',how:'Skewers land on the grill one by one. Slap your side the moment you see satay. Slap anything else and the other side gets the point. First to 5.',keys:'Keyboard: up arrow and W.',
size(){scene()},
reset(){sc=[0,0];it=K.state==='menu'?'satay':null;age=1;gap=.8;since=0;lock=0;arms=[null,null];botAt=9;res=null},
tap(i){hit(i)},
tick(dt){
  age+=dt;if(lock>0){lock-=dt;if(lock<1.1&&Math.max(...sc)>=TO)return K.finish(sc[0]>sc[1]?0:1,`${K.name(0)} ${sc[0]}, ${K.name(1)} ${sc[1]}.`);if(lock<=0&&Math.max(...sc)<TO){it=null;age=0;gap=.6}return}
  if(Math.max(...sc)>=TO)return;
  if(age>botAt){botAt=9;hit(1);return}
  if(age>gap){if(it){it=null;age=0;gap=K.rnd(.12,.3)}else next()}
},
paint(g,dt){
  const m=K.H/2,GH=21;
  for(const i of[0,1]){g.save();if(i){g.translate(100,K.H);g.rotate(Math.PI)}if(!i)g.drawImage(bed,0,0,100,K.H);
    // banana leaf
    if(0){g.save();g.translate(50,m+(m+GH)/2+6);g.rotate(-.12);oval(g,1,2,46,m*.3,0,'#0002');oval(g,0,0,46,m*.3,0,'#2f8a3b');oval(g,0,-m*.08,43,m*.2,0,'#45a64c');line(g,'#a9d98a',1.1,-45,0,45,0);for(let x=-36;x<38;x+=8){line(g,'#2f8a3b',.6,x,0,x+7,-m*.2);line(g,'#237030',.6,x,0,x+7,m*.2)}g.restore()}
    for(let n=0;n<TO;n++){const x=26+n*12,on=n<sc[i];Art.blur(g,x+.4,K.H-9,5.6,'0,0,0',.4);disc(g,x,K.H-10,4.4,on?Art.rad(g,x-1.5,K.H-11.5,0,x,K.H-10,4.4,0,'#ffffff',.75,'#ece6da',.9,'#c4bba9',1,'#f7f3ea'):'#00000055');if(on){g.save();g.translate(x,K.H-10);g.rotate(-.7);Art.stick(g,'satay',2.5);g.restore()}}
    g.restore();if(K.state!=='menu')K.say(i,K.name(i),6,50,20,'#fff8ee')}
  // grill

  for(let i=0;i<34;i++){const x=(i*37)%100,y=m-GH+7+((i*53)%(GH*2-14)),h=.5+.5*Math.sin(K.time*2+i*1.7);if(i<14)Art.blur(g,x,y,5+h*3,'255,96,20',.12+h*.3)}
  for(let x=4;x<100;x+=7.6){g.fillStyle=Art.lin(g,x,0,x+1.1,0,0,'#e8e4de',.35,'#a29c95',1,'#2f2b28');g.fillRect(x,m-GH+3.4,1.1,GH*2-6.8)}for(const y of[m-9,m+8]){g.fillStyle=Art.lin(g,0,y,0,y+1.1,0,'#f2eee8',.4,'#a8a29b',1,'#2f2b28');g.fillRect(0,y,100,1.1)}
  if(!K.calm&&Math.random()<dt*9)smoke.push({x:K.rnd(10,90),y:m+K.rnd(-10,10),t:1});smoke=smoke.filter(s=>(s.t-=dt*.6)>0);for(const s of smoke){g.globalAlpha=Math.sin(s.t*Math.PI)*.5;Art.blur(g,s.x+Math.sin(s.t*5)*3,s.y-(1-s.t)*6,7+(1-s.t)*16,'235,230,225',.4)}g.globalAlpha=1;
  if(it){const p=Math.min(1,age*9),e=p<1?.6+p*.55:1+.06*Math.max(0,1-(age-.11)*8);g.save();g.translate(50,m);g.scale(e,e);if(it==='satay'){Art.blur(g,0,0,30,'255,196,84',.5)}Art.stick(g,it,24);g.restore()}
  for(const i of[0,1]){const a=arms[i];if(!a)continue;a.t+=dt;const out=a.t<.09?a.t/.09:Math.max(0,1-(a.t-.28)/.3);if(a.t>.6){arms[i]=null;continue}
    g.save();if(i){g.translate(100,K.H);g.rotate(Math.PI)}g.translate(50,K.H+22-(m+22)*out);if(a.k&&a.t>.09)Art.stick(g,a.k,20);Art.hand(g,10,SL[i],DK[i]);g.restore()}
}});
}
