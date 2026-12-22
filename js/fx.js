// Декор и живой зал
(()=>{
 const $=id=>document.getElementById(id),R=(a,b)=>a+Math.random()*(b-a);
 const art=(box,body,cls,extra='')=>`<svg class="${cls}" viewBox="${box}" ${extra} aria-hidden="true">${body}</svg>`;
 const p=(d,cls='')=>`<path class="${cls}" d="${d}"/>`;
 document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute"><linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a93a8"/><stop offset=".25" stop-color="#34303f"/><stop offset="1" stop-color="#0d0b12"/></linearGradient></svg>');
 // Сцена: крыша, луна, мост и одинокий микрофон
 let towers='';
 [[0,190,40],[44,150,30],[78,205,46],[130,170,26],[160,225,50],[216,180,34],[254,140,30],[288,210,44],[336,165,28],[368,195,32]].forEach(([x,y,w],i)=>{towers+=`<rect x="${x}" y="${y}" width="${w}" height="${320-y}" fill="${i%2?'#171a3a':'#241b42'}"/>`;for(let k=0;k<6;k++)towers+=`<rect class="win" style="animation:win ${(3+Math.random()*6).toFixed(1)}s ${(Math.random()*8).toFixed(1)}s infinite both" x="${x+5+(k*11)%(w-9)}" y="${y+10+k*13}" width="3" height="4" fill="${k%3?'#c9a6e8':'#a9cf82'}"/>`});
 document.querySelector('.stage-art').insertAdjacentHTML('beforeend',art('0 0 400 400',
  '<rect width="400" height="400" fill="#100e28"/><circle cx="292" cy="112" r="27" fill="#cfc8dc" opacity=".55"/>'+
  '<g transform="translate(0,110)"><g class="drift" style="animation-duration:46s;animation-delay:-8s">'+p('M0 0Q30 -14 60 0T140 -4V10Q88 18 48 10T0 0Z','cloud')+'</g></g>'+'<g transform="translate(0,142)"><g class="drift" style="animation-duration:58s;animation-delay:-30s">'+p('M0 0Q30 -14 60 0T140 -4V10Q88 18 48 10T0 0Z','cloud')+'</g></g>'+'<g transform="translate(0,88)"><g class="drift" style="animation-duration:70s;animation-delay:-52s">'+p('M0 0Q30 -14 60 0T140 -4V10Q88 18 48 10T0 0Z','cloud')+'</g></g>'+towers+
  '<g fill="none" stroke="#7f9d8e" stroke-width="2">'+p('M0 290H400M20 290Q110 206 200 290Q290 206 380 290M110 248V290M290 248V290M65 266V290M155 266V290M245 266V290M335 266V290')+'</g>'+
  '<path fill="#06050b" d="M0 330H400V400H0Z"/><path stroke="#8a73a0" stroke-width="2" d="M0 330H400"/>'+
  '<g stroke="#d8cfe0" stroke-width="3" fill="#0b0910">'+p('M168 332V236M150 340L168 322L186 340')+'<rect x="157" y="204" width="22" height="34" rx="11"/>'+p('M152 224Q152 246 168 246Q184 246 184 224M159 214H177M159 222H177')+'<circle class="led" cx="168" cy="262" r="3.2" fill="#b7ff5a" stroke="none"/>'+'</g>',
  'vista','preserveAspectRatio="xMidYMax slice"')+'<i class="drape left"></i><i class="drape right"></i>');
 // Шторы: крупное оружие, патроны, маска
 const big={
  eagle:art('0 0 200 120',p('M8 22L190 20V52L112 54L106 62H88L98 112H52L62 54L8 50Z','m')+p('M14 29H182M14 42H105M150 24V48M160 24V48M170 24V48M62 68L90 66M59 82L93 80M57 96L95 94','l'),'big eagle'),
  knife:art('0 0 200 70',p('M4 40Q50 8 122 22V46Q60 56 4 40Z','m')+p('M122 14H132V56H122Z','m')+p('M132 24H192Q200 35 192 46H132Z','m')+p('M14 39Q60 30 120 31M144 26V44M158 26V44M172 26V44','l'),'big knife'),
  ak:art('0 0 280 110',p('M4 30L62 34H196V28H214V40H276V46H214V54H166Q170 84 196 104L172 110Q140 86 136 56H112L104 92H84L92 56L52 52L8 72Z','m')+p('M70 40H190M14 38L56 42M216 34V28M262 40V26M140 62Q150 84 172 102','l'),'big ak'),
  revolver:art('0 0 200 120',p('M6 28H96V20H140L158 32L166 50Q196 72 190 112H156Q158 84 134 70H96L90 56V46H6Z','m')+'<rect class="m" x="92" y="28" width="50" height="34" rx="8"/>'+p('M10 34H90M94 39H140M94 51H140M108 70Q110 92 134 72M168 70L180 104','l'),'big revolver')};
 const ammo=['<path class="brass" d="M4 6H26L34 9H40Q52 12 40 15H34L26 18H4Z"/>','<path class="brass" d="M10 4H28Q44 12 28 20H10Z"/><path class="l" d="M16 4V20"/>','<circle class="brass" cx="26" cy="12" r="11"/><circle class="m" cx="26" cy="12" r="5"/>'];
 // Расколотый театральный лик: половина комедии, половина трагедии
 const mask=art('0 0 160 200',
  p('M18 42Q80 -2 142 42Q150 134 80 194Q10 134 18 42Z','face')+p('M80 20Q112 20 142 42Q150 134 80 194L88 150L74 116L90 82L76 50Z','shade')+
  p('M20 40L6 14L40 28ZM140 40L154 14L120 28ZM80 18L70 0H90ZM80 24L88 38L80 52L72 38Z','gem')+
  p('M34 84Q52 62 70 86Q52 78 34 84ZM92 76Q110 84 126 68Q120 96 92 76Z','m')+p('M30 66Q50 50 70 68M90 66L130 50','l')+
  p('M36 132Q58 150 80 142Q104 134 126 150Q112 146 104 152L98 164L92 150L82 170L72 156L62 166L58 150Q44 148 36 132Z','m')+
  p('M80 20L76 50L90 82L74 116L88 150L80 194M76 50L52 40L44 46M90 82L114 100L112 118L128 126M74 116L48 108L36 116','crack'),'big relic');
 const waves=$('waves'),word=waves.querySelector('.word');
 ['l','r'].forEach(c=>word.insertAdjacentHTML('beforebegin',`<div class="armory ${c}"></div>`));
 window.VOCFx={fly(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  waves.querySelectorAll('.big,.ammo').forEach(e=>e.remove());
  waves.querySelectorAll('.word span').forEach(s=>{s.getAnimations().forEach(a=>a.cancel());s.animate([{backgroundPosition:'100% 0'},{backgroundPosition:'0 0'}],{duration:300,delay:{w1:400,w2:600,w3:800,w4:1000}[s.className],fill:'forwards'})});
  const L=waves.querySelector('.armory.l'),Rr=waves.querySelector('.armory.r');L.innerHTML=Rr.innerHTML='';
  const put=(box,html)=>{box.insertAdjacentHTML('beforeend',html);return box.lastElementChild};
  const enter=(el,dx,dy)=>el.animate([{translate:`${dx}vw ${dy}vh`,rotate:'-25deg',opacity:0},{translate:'0 0',rotate:'0deg',opacity:1}],{duration:800,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'});
  [['eagle',L],['knife',L],['ak',Rr],['revolver',Rr]].forEach(([n,box],i)=>enter(put(box,big[n]),i<2?-30:30,i%2?15:-15));
  if(Math.random()<.5){const box=Math.random()<.5?L:Rr,m=put(box,mask);m.style.left=box===L?'auto':'8%';m.style.right=box===L?'8%':'auto';enter(m,0,-40)}
  for(let i=0;i<34;i++){
   const el=put(i%2?Rr:L,art('0 0 56 24',ammo[i%3],'ammo'));
   el.style.left=R(0,88)+'%';el.style.top=(i%2?R(2,30):R(68,95))+'%';
   el.animate([{translate:`${R(-40,40)}vw ${R(-40,10)}vh`,rotate:'0deg'},{translate:'0 0',rotate:R(-540,540)+'deg'}],{duration:R(700,1300),easing:'ease-out',fill:'both'});
  }
 }};
 // Радар и окно с дымом
 document.querySelector('.air-info').insertAdjacentHTML('afterend','<div class="radar"><h4>ЭФИРНЫЙ РАДАР • РАЙОНЫ ГОРОДА</h4>'+[['Старый театр',84],['Северный док',62],['Центральный проспект',91],['Деловой квартал',47]].map(([n,v])=>`<div class="radar-row" data-v="${v}"><i></i><span>${n}</span><em><s style="width:${v}%"></s></em><b>${v}%</b></div>`).join('')+'</div>');
 let city='';
 for(let x=0,i=0;x<420;i++){const w=R(22,46),y=R(70,150);city+=`<rect x="${x}" y="${y}" width="${w}" height="${240-y}" fill="${i%2?'#171a3a':'#241b42'}"/>`;for(let k=0;k<5;k++)city+=`<rect x="${x+R(3,w-6)}" y="${y+R(5,70)}" width="3" height="4" fill="${k%2?'#a9cf82':'#c9a6e8'}"/>`;x+=w+2}
 const radar=document.querySelector('.radar');
 radar.insertAdjacentHTML('afterend',art('0 0 420 240',
  '<rect width="420" height="240" fill="#100e28"/><path class="beam" d="M80 160L20 0H62Z"/><path class="beam two" d="M310 160L340 0H390Z"/>'+city+
  '<g fill="none" stroke="#7f9d8e" stroke-width="2"><path d="M0 188H420M20 188Q110 100 200 188Q290 100 400 188M110 144V188M290 144V188M65 164V188M155 164V188M245 164V188M345 164V188"/></g>'+
  '<g fill="#050409"><path d="M0 0H420V240H0ZM12 12V228H408V12Z" fill-rule="evenodd"/><path d="M206 0H214V240H206Z"/><path d="M420 240H296Q300 214 330 208L352 188Q362 182 366 190L358 206L382 204Q398 212 420 196Z"/></g>'+
  '<path d="M322 182L362 201" stroke="#e8e0d8" stroke-width="5"/><circle class="ember" cx="321" cy="181.5" r="3.5" fill="#ff6a2a"/>'+
  [0,1,2].map(i=>`<path class="smoke s${i}" d="M321 178Q306 158 322 138Q340 116 318 94Q298 74 316 50"/>`).join(''),'window-art'));
 const dots=[...document.querySelectorAll('.radar-row i')];let tick=0;
 setInterval(()=>{const dot=dots[tick++%4],c=['#b7ff5a','#c25cff','#ffffff','#050408'][Math.floor(Math.random()*4)];dot.style.background=c;dot.style.boxShadow=`0 0 10px ${c}`},230);
 setInterval(()=>document.querySelectorAll('.radar-row').forEach(row=>{const v=+row.dataset.v+Math.floor(R(-2,3));row.querySelector('s').style.width=v+'%';row.querySelector('b').textContent=v+'%'}),3200);
 // Эквалайзер, зрители, режим «Безумие»
 const lights=[...document.querySelectorAll('.crowd-lights i')],count=$('audience-count'),live=$('live-screen');
 const scary=['Тишина в палате сгущается...','Голос дрожит. Стены смеются','Он замер! Выключайте свет!'];
 let on=false,n=0,top=1,last=0,quiet=0,said=0;
 setInterval(()=>{
  const now=performance.now(),dt=Math.min(.5,(now-last)/1000);last=now;
  const active=live.classList.contains('active'),v=(active&&window.VOCLive)||{level:0,voiced:false,calibrating:true};
   if(!active){on=false;window.VOCLive=null;document.body.classList.remove('mad');return}
  if(!on){on=true;n=+count.textContent.replace(/\D/g,'')||2000;top=n*1.25;quiet=0;said=0}
  if(v.calibrating)return;
  quiet=v.voiced?0:quiet+dt;
  const insane=$('difficulty').value==='insane',mad=insane&&quiet>1.7;
  if(v.voiced)n+=(20+v.level*60)*dt;
  else if(quiet>.8)n-=Math.max(25,n*.035)*(mad?2.7:1)*dt;
  n=Math.max(0,n);count.textContent=Math.round(n).toLocaleString('ru-RU');
  count.style.color=v.voiced?'#b7ff5a':'';
  const lit=Math.ceil(9*Math.min(1,n/top));lights.forEach((l,i)=>l.style.visibility=i<lit?'visible':'hidden');
  document.body.classList.toggle('mad',mad);
  if(mad&&now-said>3500){said=now;dispatchEvent(new CustomEvent('voc:reaction',{detail:{type:'silence',message:scary[Math.floor(R(0,3))]}}))}
 },90);
})();
