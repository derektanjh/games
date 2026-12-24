{
const COL=['#ffb81c','#d92f2b'],SL=['#1d8f83','#f4e2c4'],DK=['#0f5f57','#c9ac7f'],TO=5,BAD=['fishball','sausage','corn','okra'];
const {disc,box,line,oval}=Art;
let sc,it,age,gap,since,lock,arms,msg,botAt,smoke=[],res;
const next=()=>{since++;const good=since>1&&Math.random()<.24+since*.07;let k;do k=good?'satay':BAD[Math.random()*4|0];while(k===it&&!good);it=k;age=0;res=null;gap=k==='satay'?1.7:K.rnd(.55,1.15);botAt=K.bot?(k==='satay'?K.rnd(.36,.66):Math.random()<.07?K.rnd(.35,.5):9):9;K.tone(k==='satay'?520:500,.05,.07,'triangle')};
function hit(i){
  if(lock>0||!it)return;const good=it==='satay',by=good?i:1-i;lock=1.5;since=0;
  arms[i]={t:0,k:good?it:null};if(!good)arms[i].bad=1;sc[by]++;
  const t=['',''];if(good){t[i]=age.toFixed(2)+'s!';t[1-i]='Too slow';K.tune([660,880,1100],.06);K.burst(50,K.H/2,30,['#ffc02e','#ff7a2e','#fff8ee'],90)}
  else{t[i]='Not satay!';t[1-i]='Free point!';K.tone(220,.35,.2,'sawtooth',90)}
  K.shake=.8;K.buzz(good?30:[40,40,40]);K.cry(t[0],t[1],'#fff8ee',1.3);if(good)it=null;res=good?null:i;
}
K.run({taps:1,title:'Satay Duel',how:'Skewers land on the grill one by one. Slap your side the moment you see satay. Slap anything else and the other side gets the point. First to 5.',keys:'Keyboard: up arrow and W.',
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
  for(const i of[0,1]){g.save();if(i){g.translate(100,K.H);g.rotate(Math.PI)}g.fillStyle=COL[i];g.fillRect(0,m,100,m);
    // banana leaf
    g.save();g.translate(50,m+(m+GH)/2+6);g.rotate(-.12);oval(g,1,2,46,m*.3,0,'#0002');oval(g,0,0,46,m*.3,0,'#2f8a3b');oval(g,0,-m*.08,43,m*.2,0,'#45a64c');line(g,'#a9d98a',1.1,-45,0,45,0);for(let x=-36;x<38;x+=8){line(g,'#2f8a3b',.6,x,0,x+7,-m*.2);line(g,'#237030',.6,x,0,x+7,m*.2)}g.restore();
    for(let n=0;n<TO;n++){const x=26+n*12,on=n<sc[i];disc(g,x+.4,K.H-9.2,4.2,'#0003');disc(g,x,K.H-10,4.2,on?'#fff8ee':'#0000002e');if(on){g.save();g.translate(x,K.H-10);g.rotate(-.7);Art.stick(g,'satay',2.5);g.restore()}}
    g.restore();if(K.state!=='menu')K.say(i,K.name(i),6,50,20,'#fff8ee')}
  // grill
  g.fillStyle='#0004';g.fillRect(0,m+GH,100,2.5);g.fillStyle='#3b3634';g.fillRect(0,m-GH,100,GH*2);g.fillStyle='#56504c';g.fillRect(0,m-GH,100,2);g.fillStyle='#1c1210';g.fillRect(0,m-GH+4,100,GH*2-8);
  for(let i=0;i<34;i++){const x=(i*37)%100,y=m-GH+7+((i*53)%(GH*2-14)),h=.5+.5*Math.sin(K.time*2+i*1.7);disc(g,x,y,3.3,'#3a1a12');disc(g,x-.4,y-.4,2.4,`rgb(${170+h*85|0},${50+h*70|0},20)`)}
  g.fillStyle='#8b8580';for(let x=4;x<100;x+=7.6)g.fillRect(x,m-GH+4,1.1,GH*2-8);g.fillRect(0,m-9,100,1);g.fillRect(0,m+8,100,1);
  if(!K.calm&&Math.random()<dt*7)smoke.push({x:K.rnd(10,90),y:m+K.rnd(-10,10),t:1});smoke=smoke.filter(s=>(s.t-=dt*.6)>0);for(const s of smoke){g.globalAlpha=s.t*.16;disc(g,s.x+Math.sin(s.t*5)*3,s.y,4+(1-s.t)*12,'#fff')}g.globalAlpha=1;
  if(it){const p=Math.min(1,age*9),e=p<1?.6+p*.55:1+.06*Math.max(0,1-(age-.11)*8);g.save();g.translate(50,m);g.scale(e,e);if(it==='satay'){g.globalAlpha=.35;disc(g,0,0,24,'#ffcf5a');g.globalAlpha=1}Art.stick(g,it,24);g.restore()}
  for(const i of[0,1]){const a=arms[i];if(!a)continue;a.t+=dt;const out=a.t<.09?a.t/.09:Math.max(0,1-(a.t-.28)/.3);if(a.t>.6){arms[i]=null;continue}
    g.save();if(i){g.translate(100,K.H);g.rotate(Math.PI)}g.translate(50,K.H+22-(m+22)*out);if(a.k&&a.t>.09)Art.stick(g,a.k,20);Art.hand(g,10,SL[i],DK[i]);g.restore()}
}});
}
