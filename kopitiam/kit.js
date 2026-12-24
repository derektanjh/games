// Shared shell for the two-player games: canvas, sound, touch, cards, countdown, link to the game box.
// The stage is 100 units wide and K.H tall. Player 0 sits at the bottom, player 1 at the top, upside down.
const K={H:180,S:4,X:0,state:'menu',bot:false,n:['Near side','Far side'],time:0,shout:null,bits:[],shake:0,keys:{},held:new Map(),
calm:matchMedia('(prefers-reduced-motion:reduce)').matches};
{
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v;K.rnd=rnd;K.clamp=clamp;
let mute=false;try{mute=localStorage.getItem('box-mute')==='1'}catch{}
const post=m=>{if(parent!==window)parent.postMessage({box:1,...m},'*')};
addEventListener('message',e=>{if(e.source!==parent||!e.data?.box)return;if(e.data.n)K.n=e.data.n;if(e.data.tot&&K.state==='over')$('tally').textContent=`Overall: ${K.n[0]} ${e.data.tot[0]}, ${K.n[1]} ${e.data.tot[1]}`});
const $=i=>document.getElementById(i);
let ac;const wake=()=>{try{ac=ac||new (window.AudioContext||webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch{}};
K.tone=(f,d,v,type='sine',to=f,at=0)=>{if(!ac||mute||ac.state!=='running')return;const t=ac.currentTime+at,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)};
K.tune=(a,gap=.09)=>a.forEach((f,i)=>K.tone(f,.22,.13,'triangle',f,i*gap));
K.buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch{}};
K.burst=(x,y,n,cols,v)=>{if(K.calm)return;for(let i=0;i<n&&K.bits.length<160;i++){const a=rnd(0,7),s=rnd(.2,1)*v;K.bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,a,s:rnd(.8,2.4),t:rnd(.4,1),c:cols[i%cols.length]})}};
K.say=(i,txt,size,x,y,col,sc=1)=>{const g=K.g;g.save();g.translate(i?100-x:x,i?y:K.H-y);if(i)g.rotate(Math.PI);g.scale(sc,sc);g.font=`400 ${size}px "Lilita One","Arial Rounded MT Bold",Impact,sans-serif`;const w=g.measureText(txt).width;if(w>88)g.scale(88/w,88/w);g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(txt,0,0);g.restore()};
K.cry=(a,b,c='#fff8ee',life=.9)=>K.shout={t:[a,b],c,life,age:0};
K.dir=i=>{const k=K.keys,d=i?['KeyA','KeyD','KeyW','KeyS']:['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];return[!!k[d[1]]-!!k[d[0]],!!k[d[3]]-!!k[d[2]]]};
const dares=['Buys the next kopi','Gives a two-minute shoulder massage','Says three things they love about the winner','Lets the winner pick the next movie','Does the winner’s best impression','Sings one chorus, loudly','Orders supper tonight','Takes a silly selfie, winner picks the pose','Hands over the good pillow','Plans the next date','Washes the dishes next time','Speaks in a funny accent for five minutes','Owes one very long hug','Fetches snacks on request for an hour'];
let di=-1;const dare=()=>{let n;do n=Math.random()*dares.length|0;while(n===di);di=n;$('dare').textContent=dares[n]};

K.run=G=>{
  document.body.insertAdjacentHTML('beforeend',`<canvas id="c" aria-label="Game"></canvas><button id="pause" aria-label="Pause" hidden><i></i></button>
<div class="wrap" id="start"><div class="card"><h1>${G.title}</h1><p>${G.how}</p><button class="go" id="duo">Play together</button><button class="alt" id="solo">Practise against the bot</button><button class="alt all">All games</button></div></div>
<div class="wrap" id="rest" hidden><div class="card"><h2>Paused</h2><p>${G.how} ${G.keys}</p><button class="go" id="resume">Carry on</button><button class="alt" id="mute"></button><button class="alt all">All games</button></div></div>
<div class="wrap" id="over" hidden><div class="card"><h2 id="won"></h2><p id="line"></p><div class="dare"><span id="who"></span><b id="dare"></b><button id="reroll">Pick another</button></div><p id="tally"></p><button class="go" id="again">Rematch</button><button class="alt all">All games</button></div></div>`);
  const cv=$('c'),g=K.g=cv.getContext('2d');let VW,VH,DPR,count=0,last=0;
  const name=K.name=i=>i&&K.bot?'Bot':K.n[i];
  const size=()=>{VW=innerWidth;VH=innerHeight;if(!VW||!VH)return;DPR=Math.min(devicePixelRatio||1,2);const w=Math.min(VW,VH/1.35);K.S=w/100;K.X=(VW-w)/2;K.H=VH/K.S;cv.width=VW*DPR;cv.height=VH*DPR;K.px=K.S*DPR;G.size&&G.size();$('pause').style.left=K.X+w-24+'px';$('pause').style.top=VH/2+'px'};
  const show=s=>{for(const i of['start','rest','over'])$(i).hidden=i!==s;$('pause').hidden=!!s};
  const begin=bot=>{K.bot=bot;K.held.clear();K.bits=[];K.shout=null;G.reset();K.state='count';count=3;last=4;show()};
  K.finish=(by,text)=>{if(K.state!=='play')return;K.state='ending';K.held.clear();K.tune(by<0?[392,392]:[523,659,784,1047,784,1047],.12);
    if(by>=0&&!K.bot)post({win:by});
    setTimeout(()=>{K.state='over';$('won').textContent=by<0?'A draw!':name(by)+' wins!';$('line').textContent=text;$('tally').textContent='';if(by>=0&&!K.bot)post({hi:1});
      document.querySelector('.dare').hidden=by<0||K.bot;if(by>=0){$('who').textContent=name(1-by)+' pays up:';dare()}show('over')},1700)};
  const halt=()=>{if(K.state!=='play'&&K.state!=='count')return;K.was=K.state;K.state='pause';K.held.clear();K.keys={};show('rest')};
  const on=(e,f)=>e.addEventListener('click',()=>{wake();K.tone(620,.07,.08,'triangle',820);f()});
  on($('duo'),()=>begin(false));on($('solo'),()=>begin(true));on($('again'),()=>begin(K.bot));on($('pause'),halt);on($('resume'),()=>{K.state=K.was;show()});on($('reroll'),dare);
  const mt=()=>$('mute').textContent='Sound: '+(mute?'off':'on');on($('mute'),()=>{mute=!mute;try{localStorage.setItem('box-mute',mute?'1':'0')}catch{}mt()});mt();
  document.querySelectorAll('.all').forEach(b=>{if(parent===window)b.hidden=true;on(b,()=>post({home:1}))});
  const at=e=>[(e.clientX-K.X)/K.S,e.clientY/K.S];
  cv.addEventListener('pointerdown',e=>{wake();if(K.state!=='play'&&K.state!=='count')return;const[x,y]=at(e),i=K.bot?0:G.who?G.who(x,y):y<K.H/2?1:0;
    if(!G.taps&&[...K.held.values()].includes(i))return;K.held.set(e.pointerId,i);try{cv.setPointerCapture(e.pointerId)}catch{}
    if(G.move)G.move(i,x,y,e.pointerType==='touch');if(G.tap&&K.state==='play')G.tap(i)});
  cv.addEventListener('pointermove',e=>{const i=K.held.get(e.pointerId);if(i!=null&&G.move)G.move(i,...at(e),e.pointerType==='touch')});
  for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>K.held.delete(e.pointerId));
  for(const n of['touchstart','touchmove'])cv.addEventListener(n,e=>e.preventDefault(),{passive:false});
  document.addEventListener('gesturestart',e=>e.preventDefault());cv.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('keydown',e=>{if(e.code==='Escape')return halt();if(K.state!=='play'||e.repeat||!/^(Arrow|Key[WASD])/.test(e.code))return;e.preventDefault();K.keys[e.code]=1;if(G.tap)G.tap(e.code[0]==='A'||K.bot?0:1)});
  addEventListener('keyup',e=>K.keys[e.code]=0);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});addEventListener('resize',size);
  let prev=0;
  const loop=now=>{requestAnimationFrame(loop);const dt=clamp((now-prev)/1000,0,.05);prev=now;if(K.state==='pause')return;K.time+=dt;
    if(K.state==='count'){count-=dt*1.4;const c=Math.ceil(count);if(c!==last){last=c;if(c>0){K.cry(''+c,''+c,'#fff8ee',.7);K.tone(440,.12,.14,'triangle')}else{K.state='play';K.cry('Go!','Go!','#ffd95c',.6);K.tone(880,.25,.16,'triangle')}}}
    if(K.state==='play')G.tick(dt);
    K.shake=Math.max(0,K.shake-dt*2.6);K.bits=K.bits.filter(b=>(b.t-=dt)>0);for(const b of K.bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=1-3*dt;b.vy*=1-3*dt;b.a+=dt*6}
    const s=K.shout;if(s&&(s.age+=dt)>s.life)K.shout=null;
    if(!VW)return;
    g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,VW,VH);g.save();g.beginPath();g.rect(K.X,0,K.S*100,VH);g.clip();
    const q=K.calm?0:K.shake*K.shake*2.5;g.translate(K.X+rnd(-q,q)*K.S,rnd(-q,q)*K.S);g.scale(K.S,K.S);G.paint(g,dt);
    for(const b of K.bits){g.globalAlpha=Math.min(1,b.t*2);g.save();g.translate(b.x,b.y);g.rotate(b.a);g.fillStyle=b.c;g.fillRect(-b.s/2,-b.s/2,b.s,b.s*.7);g.restore()}g.globalAlpha=1;
    const t=K.shout;if(t){const a=t.age,sc=a<.15?.4+a*5.3:a<.25?1.2-(a-.15)*2:1;g.globalAlpha=clamp((t.life-a)*5,0,1);for(const i of[0,1])if(t.t[i]){K.say(i,t.t[i],15,50,K.H*.27-1.1,'#2a0f08',sc);K.say(i,t.t[i],15,50,K.H*.27,t.c,sc)}g.globalAlpha=1}
    g.restore()};
  size();G.reset();post({hi:1});requestAnimationFrame(t=>{prev=t;loop(t)});
};
}
