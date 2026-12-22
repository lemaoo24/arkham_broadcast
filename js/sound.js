// Вся музыка и эффекты синтезируются на Web Audio API
(()=>{
 let ctx,master,music,mix,analyser,fx,noise,timer,beat=0,next=0,mad=false,level=1,enabled=true;
 try{enabled=localStorage.getItem('voc-sound')!=='off'}catch{}
 const $=id=>document.getElementById(id),hz=m=>440*2**((m-69)/12);
 const gain=(v,to)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g};
 function init(){
  if(ctx)return;
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=gain(1,ctx.destination);music=gain(0,master);mix=gain(1,music);analyser=ctx.createAnalyser();analyser.fftSize=256;analyser.smoothingTimeConstant=.55;mix.connect(analyser);
  fx=gain(.9,master);const echo=ctx.createDelay(1),fb=gain(.38,echo);echo.delayTime.value=.26;fx.connect(echo);echo.connect(fb);echo.connect(gain(.5,master));
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
  const n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
  // виниловый треск
  const crackle=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),c=crackle.getChannelData(0);
  for(let i=0;i<c.length;i++)c[i]=Math.random()<.00025?Math.random()-.5:(Math.random()-.5)*.008;
  const s=ctx.createBufferSource();s.buffer=crackle;s.loop=true;s.connect(gain(.25,mix));s.start();
 }
 function tone(f,t,len,vol,type='sine',to=mix,detune=0,attack=.012){
  const o=ctx.createOscillator(),g=gain(0,to);o.type=type;o.frequency.value=f;o.detune.value=detune;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g);o.start(t);o.stop(t+len+.05);return o;
 }
 function hiss(t,len,vol,freq,to=mix){
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=gain(0,to);s.buffer=noise;f.type='bandpass';f.frequency.value=freq;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f);f.connect(g);s.start(t,Math.random());s.stop(t+len);return f;
 }
 // 0 лёгкий лаунж: пианино и неспешный ритм
 const cozy=[[53,57,60,64],[50,53,57,60],[55,58,62,65],[52,55,58,60]],pent=[60,62,65,67,69,72,74];
 const piano=(m,t,len,v)=>{tone(hz(m),t,len,v);tone(hz(m)*2,t,len*.4,v*.2,'triangle')};
 function easy(b,t){
  const bar=Math.floor(b/4)%4,q=b%4,d=60/68;
  if(q===0){cozy[bar].forEach((m,i)=>piano(m,t+i*.07,2.2,.032));tone(hz(cozy[bar][0]-24),t,1.9,.15)}
  if(q===2&&Math.random()<.7)piano(pent[Math.floor(Math.random()*pent.length)],t+d*.1,1.6,.04);
  if(q===2)tone(hz(cozy[bar][0]-12),t,1,.07);
  hiss(t,.2,.012,5200);return d;
 }
 // 1 средний: загадочный джаз, выраженный контрабас, лёгкая перкуссия
 const myst=[[50,53,57,64],[51,55,58,62],[45,49,52,58],[50,53,57,60]],roots=[38,39,33,38];
 function mid(b,t){
  const bar=Math.floor(b/4)%4,q=b%4,d=60/88,r=roots[bar];
  tone(hz(r+[0,7,3,6][q]),t,d*.9,.3,'triangle');
  if(q===0||q===2){const at=t+(q?d*.66:0);for(const m of myst[bar]){tone(hz(m),at,1.2,.03);tone(hz(m+12),at,.4,.008)}}
  hiss(t,.1,q%2?.05:.025,6200);hiss(t+d*.66,.05,.02,7000);
  if(q%2)hiss(t,.05,.07,2300);
  if(q===3&&Math.random()<.5)tone(hz(myst[bar][2]+12),t+d*.66,.6,.03);
  return d;
 }
 // 2 тяжёлый: пульсирующий минорный саспенс
 const dark=[[33,36,40,45],[29,33,36,41],[38,41,45,50],[40,44,47,52]];
 function hard(b,t){
  const bar=Math.floor(b/8)%4,st=b%8,d=60/118/2,r=dark[bar][0];
  tone(hz(r),t,d*1.6,st%2?.12:.32,'triangle');
  if(st%4===0){const o=tone(100,t,.22,.34,'sine');o.frequency.exponentialRampToValueAtTime(42,t+.18)}
  tone(hz(dark[bar][[1,2,3,2,1,3,2,1][st]]+12),t,d*1.3,.035,'triangle');
  if(st%2)hiss(t,.05,.03,8000);
  if(st===0)tone(hz(r+25),t,2.2,.02,'sawtooth',mix,0,.5);
  return d;
 }
 // «Безумие»: расстроенная шарманка, пульс и низкий бас
 const organ=[62,65,69,68,62,65,70,69,61,64,69,68,61,67,66,64];
 function asylum(b,t){
  const d=.32,m=organ[b%16];
  tone(hz(m),t,.5,.045,'triangle',mix,-14);tone(hz(m),t,.5,.03,'triangle',mix,17);
  if(b%2===0){tone(hz(b%16<8?38:37),t,.55,.25);tone(hz(26),t+.14,.3,.18)}
  if(b%8===0){tone(hz(50),t,2.5,.025,'sawtooth',mix,0,.8);tone(hz(56),t,2.5,.018,'sawtooth',mix,8,.8)}
  return d;
 }
 function schedule(){
  if(ctx.state!=='running')return;
  if(next<ctx.currentTime)next=ctx.currentTime+.05;
  while(next<ctx.currentTime+.25)next+=(mad?asylum:[easy,mid,hard][level])(beat++,next);
  const live=$('live-screen').classList.contains('active');
  music.gain.setTargetAtTime(live?.22:.6,Math.max(ctx.currentTime,hold),.4);
 }
 let hold=0;
 function start(){if(!enabled)return;init();ctx.resume();if(!timer){mad=$('difficulty').selectedIndex===3;level=Math.min(2,$('difficulty').selectedIndex);timer=setInterval(schedule,60)}}
 function thud(){
  if(!enabled)return;const t=ctx.currentTime;
  const o=tone(150,t,.11,.32,'sine',master,0,.003);o.frequency.exponentialRampToValueAtTime(55,t+.09);
  hiss(t,.025,.12,420,master);
 }
 function scratch(){
  const t=ctx.currentTime,f=hiss(t,1.2,.5,2600,master);f.Q.value=3;
  [[.18,500],[.34,2900],[.55,700],[.7,1900],[1.15,120]].forEach(([at,v])=>f.frequency.exponentialRampToValueAtTime(v,t+at));
  const o=tone(520,t,1.1,.09,'sawtooth',master);o.frequency.exponentialRampToValueAtTime(40,t+1);
 }
 function change(idx){
  const toMad=idx===3,was=mad,prev=level;mad=toMad;level=Math.min(2,idx);
  if(!enabled||!ctx||(toMad===was&&level===prev))return;
  const t=ctx.currentTime,len=toMad&&!was?1.3:.5;
  music.gain.cancelScheduledValues(t);music.gain.setValueAtTime(0,t);hold=t+len;next=t+len;beat=0;
  if(toMad&&!was)scratch();else if(!toMad&&was)hiss(t,.5,.12,1200,master);
 }
 // Эффекты стража крыш: взмах плаща, шелест крыльев, низкое эхо
 window.VOCSound={guard(kind){
  if(!enabled||!ctx||ctx.state!=='running')return;
  const t=ctx.currentTime,f=hiss(t,.55,kind==='jump'?.05:.09,500,fx);
  f.frequency.exponentialRampToValueAtTime(kind==='jump'?1100:160,t+.5);
  if(kind!=='jump')for(let i=0;i<6;i++)hiss(t+.1+i*.07,.05,.03,3600,fx);
  tone(70,t,.8,.07,'sine',fx);
 }};
 // Эквалайзер в шапке следует за музыкой
 const bars=[...document.querySelectorAll('.freq i')],bins=new Uint8Array(128),bands=[[0,2],[2,4],[4,8],[8,16],[16,40]],val=[0,0,0,0,0],tgt=[0,0,0,0,0];let chaos=0;
 (function eq(now){
  requestAnimationFrame(eq);
  const on=enabled&&ctx&&ctx.state==='running'&&timer;
  if(on&&mad&&ctx.currentTime>=hold){if(now-chaos>85){chaos=now;tgt.forEach((_,i)=>tgt[i]=.2+Math.random()*.8)}}
  else if(on){analyser.getByteFrequencyData(bins);bands.forEach(([a,b],i)=>{let m=0;for(let k=a;k<b;k++)m+=bins[k];tgt[i]=Math.min(1,m/(b-a)/255*2.0)})}
  bars.forEach((el,i)=>{const goal=on?Math.max(.1,tgt[i]):.08;val[i]+=(goal-val[i])*(mad?.65:.35);el.style.transform=`scaleY(${val[i].toFixed(3)})`});
 })(0);
 function label(){const b=$('sound-toggle');b.textContent=(enabled?'🔊':'🔇');b.insertAdjacentHTML('beforeend','<span> ЗВУК: '+(enabled?'ВКЛ':'ВЫКЛ')+'</span>');b.setAttribute('aria-pressed',enabled)}
 $('sound-toggle').addEventListener('click',()=>{
  enabled=!enabled;try{localStorage.setItem('voc-sound',enabled?'on':'off')}catch{}label();
  if(enabled){start();thud()}else ctx?.suspend();
 });
 document.addEventListener('click',e=>{const b=e.target.closest('button, a.wordmark');if(b&&b.id!=='sound-toggle'){start();thud()}},true);
 $('difficulty').addEventListener('change',e=>change(e.target.selectedIndex));
 label();
})();
