// Shared drawings. Each draws round 0,0 at size r.
const Art=(()=>{
const T=Math.PI*2;
const disc=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,Math.max(r,0),0,T);c.fill()};
const oval=(c,x,y,a,b,t,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,t,0,T);c.fill()};
const box=(c,x,y,w,h,r,f)=>{r=Math.min(r,w/2,h/2);c.fillStyle=f;c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.fill()};
const line=(c,col,w,...p)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()};
const face=(c,r,col,mood=0)=>{ // mood: 1 happy, -1 sad
  c.strokeStyle=c.fillStyle=col;c.lineWidth=r*.12;c.lineCap='round';
  for(const s of[-1,1]){if(mood>0){c.beginPath();c.arc(s*r*.38,0,r*.15,Math.PI,T);c.stroke()}else disc(c,s*r*.38,-r*.05,r*.13,col)}
  c.beginPath();if(mood<0)c.arc(0,r*.5,r*.18,Math.PI+.3,T-.3);else c.arc(0,r*.14,r*.2,.3,Math.PI-.3);c.stroke()};
function cup(c,r,pink){
  c.lineCap='round';c.strokeStyle='#fffaf2';c.lineWidth=r*.2;c.beginPath();c.ellipse(r,-r*.3,r*.3,r*.24,-.4,-1.6,1.6);c.stroke();
  disc(c,r*.06,r*.12,r,'#0003');disc(c,0,0,r,'#fffaf2');
  for(let i=0;i<12;i++){const a=i/12*T;disc(c,Math.cos(a)*r*.86,Math.sin(a)*r*.86,r*(i%2?.05:.08),pink?'#d93d5e':'#12806c')}
  disc(c,0,0,r*.73,'#d9c6b2');disc(c,0,0,r*.69,pink?'#ff9fb4':'#6b3417');face(c,r*.6,pink?'#7a1630':'#fff1dc')}
function tart(c,r){
  c.fillStyle='#d98d3a';c.beginPath();for(let i=0;i<=72;i++){const a=i/72*T,q=r*(.95+.05*Math.cos(a*18));c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.fill();
  disc(c,0,0,r*.76,'#b5641f');disc(c,0,0,r*.71,'#ffc531');disc(c,r*.3,r*.2,r*.13,'#b45c1566');disc(c,-r*.2,r*.35,r*.09,'#b45c1566');
  c.strokeStyle='#fffbd8';c.lineWidth=r*.09;c.lineCap='round';c.beginPath();c.arc(0,0,r*.54,3.5,4.5);c.stroke()}
// paint roller, handle pointing down; full is 0..1
function roller(c,r,col,dark,full=1){
  line(c,'#0003',r*.3,r*1.2,r*.2,r*1.2,r*1.1,r*.1,r*1.35,r*.1,r*1.9);
  line(c,'#aab4bd',r*.17,-r*1,0,r*1.16,0,r*1.16,r*.9,0,r*1.12,0,r*1.7);
  box(c,-r*.2,r*1.5,r*.4,r*1.25,r*.2,'#8d4a22');box(c,-r*.2,r*1.5,r*.17,r*1.25,r*.1,'#c07a45');
  box(c,-r,-r*.4,r*2,r*.88,r*.2,dark);box(c,-r,-r*.46,r*2,r*.84,r*.2,'#efe6d8');
  if(full>0){c.save();c.beginPath();c.rect(-r,-r*.5,r*2*full,r);c.clip();box(c,-r,-r*.46,r*2,r*.84,r*.2,col);box(c,-r*.9,-r*.36,r*1.8,r*.16,r*.08,'#ffffff66');c.restore()}}
function bucket(c,r){
  oval(c,r*.1,r*.7,r*.9,r*.35,0,'#0003');c.strokeStyle='#66727c';c.lineWidth=r*.1;c.beginPath();c.arc(0,-r*.35,r*.72,Math.PI,T);c.stroke();
  c.fillStyle='#c4ced6';c.beginPath();c.moveTo(-r*.75,-r*.4);c.lineTo(r*.75,-r*.4);c.lineTo(r*.56,r*.75);c.quadraticCurveTo(0,r*.95,-r*.56,r*.75);c.fill();
  c.fillStyle='#97a4ae';c.beginPath();c.moveTo(r*.3,-r*.4);c.lineTo(r*.75,-r*.4);c.lineTo(r*.56,r*.75);c.lineTo(r*.25,r*.84);c.fill();
  oval(c,0,-r*.4,r*.75,r*.26,0,'#e8eef2');oval(c,0,-r*.38,r*.63,r*.19,0,'#d62f6b');oval(c,-r*.35,-r*.1,r*.12,r*.32,0,'#d62f6b')}
// everything on a stick; r is half the length
function stick(c,k,r){
  c.save();c.translate(r*.05,r*.12);line(c,'#0004',r*.07,-r*1.3,0,r*1.05,0);line(c,'#0003',r*.4,-r*.6,0,r*.7,0);c.restore();
  line(c,'#e3bd80',r*.07,-r*1.35,0,r*1.05,0);
  if(k==='satay')for(let i=0;i<4;i++){const x=r*(-.52+i*.4);c.save();c.translate(x,0);c.rotate(i%2?.12:-.14);
    box(c,-r*.2,-r*.2,r*.4,r*.44,r*.12,'#7d3510');box(c,-r*.2,-r*.23,r*.4,r*.4,r*.12,'#c96a1c');box(c,-r*.14,-r*.18,r*.24,r*.1,r*.05,'#f2a848');line(c,'#5a230a',r*.045,-r*.1,r*.1,r*.1,-r*.06);c.restore()}
  if(k==='fishball')for(let i=0;i<4;i++){const x=r*(-.52+i*.4);disc(c,x,r*.02,r*.21,'#d8c9b0');disc(c,x,-r*.01,r*.2,'#fff6e6');disc(c,x-r*.06,-r*.07,r*.05,'#fff')}
  if(k==='sausage'){box(c,-r*.75,-r*.17,r*1.55,r*.4,r*.2,'#8f1f16');box(c,-r*.75,-r*.21,r*1.55,r*.4,r*.2,'#d8432e');for(let i=0;i<5;i++)line(c,'#8f1f16',r*.045,-r*.5+i*r*.25,r*.08,-r*.4+i*r*.25,-r*.12);box(c,-r*.6,-r*.15,r*1.1,r*.06,r*.03,'#ff9a83')}
  if(k==='corn'){oval(c,r*.02,r*.04,r*.8,r*.26,0,'#c98a00');oval(c,0,0,r*.79,r*.24,0,'#ffd23b');for(let i=-5;i<6;i++)for(const y of[-.11,0,.11])disc(c,i*r*.125+(y?r*.05:0),y*r,r*.045,'#eda900')}
  if(k==='okra')for(let i=0;i<3;i++){const x=r*(-.45+i*.48);c.save();c.translate(x,0);c.rotate(1.15);oval(c,0,r*.03,r*.34,r*.12,0,'#2c6b1f');oval(c,0,0,r*.33,r*.11,0,'#62ad36');line(c,'#a5dc6b',r*.03,-r*.24,0,r*.24,0);disc(c,-r*.33,0,r*.07,'#2c6b1f');c.restore()}}
function hand(c,r,sleeve,dark){ // reaches up from below; fingertips at 0,0
  box(c,-r*.62,r*1.7,r*1.24,r*12,r*.2,dark);box(c,-r*.62,r*1.7,r*1,r*12,r*.2,sleeve);box(c,-r*.72,r*1.6,r*1.44,r*.42,r*.2,'#fff8ee');
  const s='#f0b583';for(let i=0;i<4;i++)box(c,-r*.58+i*r*.29,(i%3?-r*.05:r*.14),r*.27,r*.95,r*.14,i==3?'#dc9b68':s);
  box(c,-r*.58,r*.55,r*1.14,r*1.25,r*.34,s);c.save();c.translate(-r*.5,r*1.2);c.rotate(-.7);box(c,-r*.15,-r*.75,r*.3,r*.95,r*.15,s);c.restore()}
function durian(c,r,mood){
  c.fillStyle='#5d7a14';c.beginPath();for(let i=0;i<36;i++){const a=i/36*T,q=r*(i%2?.86:1.12);c.lineTo(Math.cos(a)*q,Math.sin(a)*q*.98)}c.closePath();c.fill();
  disc(c,-r*.06,-r*.08,r*.84,'#94b02a');
  for(const[x,y]of[[-.5,-.4],[0,-.62],[.45,-.42],[-.62,.12],[.6,.1],[-.36,.55],[.3,.58],[0,.72]]){c.fillStyle='#5d7a14';c.beginPath();c.moveTo(x*r-r*.13,y*r+r*.1);c.lineTo(x*r,y*r-r*.14);c.lineTo(x*r+r*.13,y*r+r*.1);c.fill()}
  box(c,-r*.09,-r*1.3,r*.18,r*.4,r*.06,'#6b4a1d');
  line(c,'#26320a',r*.1,-r*.38,-r*.2,-r*.14,-r*.08);line(c,'#26320a',r*.1,r*.38,-r*.2,r*.14,-r*.08);disc(c,-r*.24,r*.04,r*.09,'#26320a');disc(c,r*.24,r*.04,r*.09,'#26320a');line(c,'#26320a',r*.09,-r*.16,r*.32,0,r*.25,r*.16,r*.32)}
function fruit(c,k,r){
  if(k==='durian')return durian(c,r);
  if(k==='mango'){c.save();c.rotate(-.5);oval(c,0,r*.06,r*1.05,r*.76,0,'#e07b00');oval(c,-r*.06,0,r*.98,r*.7,0,'#ffb61f');oval(c,-r*.4,-r*.2,r*.4,r*.24,.2,'#ff8a5c88');c.restore();line(c,'#6b4a1d',r*.12,r*.55,-r*.62,r*.68,-r*.86)}
  if(k==='rambutan'){for(let i=0;i<20;i++){const a=i/20*T;line(c,i%2?'#b7d04a':'#ff7d6b',r*.09,Math.cos(a)*r*.6,Math.sin(a)*r*.6,Math.cos(a+.25)*r*1.12,Math.sin(a+.25)*r*1.12)}disc(c,0,0,r*.76,'#c21f2e');disc(c,-r*.08,-r*.1,r*.62,'#ea3f45')}
  if(k==='mangosteen'){disc(c,0,r*.08,r*.95,'#3d0f35');disc(c,-r*.06,r*.02,r*.88,'#6d1f5c');for(let i=0;i<4;i++){const a=i/4*T+.4;oval(c,Math.cos(a)*r*.34,-r*.5+Math.sin(a)*r*.18,r*.3,r*.2,a,'#8fbf3f')}disc(c,0,-r*.52,r*.13,'#5c7d22')}
  c.save();c.translate(0,r*.16);face(c,r*.62,k==='mangosteen'||k==='rambutan'?'#ffe9e2':'#6b2c00');c.restore()}
function basket(c,r,trim,mood){ // half width r
  oval(c,r*.05,r*.72,r*.92,r*.18,0,'#0003');
  c.fillStyle='#8a5220';c.beginPath();c.moveTo(-r,-r*.2);c.lineTo(r,-r*.2);c.quadraticCurveTo(r*.86,r*.72,r*.66,r*.74);c.lineTo(-r*.66,r*.74);c.quadraticCurveTo(-r*.86,r*.72,-r,-r*.2);c.fill();
  c.save();c.clip();for(let y=0;y<5;y++)for(let x=-6;x<7;x++)box(c,(x+(y%2?.5:0))*r*.2-r*.09,-r*.2+y*r*.2,r*.18,r*.15,r*.05,x>2?'#c0803c':'#dda35a');c.restore();
  oval(c,0,-r*.2,r,r*.2,0,trim);oval(c,0,-r*.19,r*.86,r*.13,0,'#5a3212');
  c.save();c.translate(0,r*.24);disc(c,-r*.44,r*.14,r*.08,'#f2806a');disc(c,r*.44,r*.14,r*.08,'#f2806a');face(c,r*.55,'#3a1c08',mood);c.restore()}
return{T,disc,oval,box,line,face,cup,tart,roller,bucket,stick,hand,durian,fruit,basket}})();
