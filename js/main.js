(() => {
 const $=id=>document.getElementById(id);let audio=null,speech=null,analyzer=null,timer=null,elapsed=0,liveStarted=false,lastReactionAt=0,latestScore=null,frameLevel=0;
 const DURATION=75,rand=(min,max)=>Math.floor(Math.random()*(max-min+1))+min;
 const facts=[
  'В старом театре Аркхэма аплодисменты иногда звучат раньше, чем заканчивается выступление.',
  'Самая долгая пауза в эфире длится всего секунду — если зал действительно слушает.',
  'Городской архив не хранит голоса. Он хранит последствия сказанных слов.',
  'В каждом районе Аркхэма есть своя публика: от любопытных наблюдателей до строгих критиков.',
  'Театральная маска скрывает лицо, но не способна скрыть интонацию.',
  'Ночной эфир начинается не с первого слова, а с решения выйти на сцену.',
  'Зрители забывают слова, но долго помнят, каким голосом они были сказаны.',
  'За кулисами старого театра до сих пор горит лампа, которую никто не включает.',
  'Уверенный шёпот способен собрать больше внимания, чем растерянный крик.',
  'Суфлёрская будка пустует много лет, но подсказки из неё иногда слышны.',
  'Готэм не аплодирует из вежливости. Здесь каждый хлопок нужно заслужить.',
  'Пауза перед главной фразой заставляет зал наклониться вперёд.',
  'Занавес помнит сотни премьер и ни одного по-настоящему скучного злодея.',
  'Смех в темноте заразителен, особенно когда непонятно, кто начал.',
  'Ровный темп успокаивает публику. Внезапная перемена будит даже галёрку.',
  'Говорят, третье кресло в первом ряду всегда тёплое.',
  'Интонация в конце фразы решает, вопрос это или приговор.',
  'Старые прожекторы мигают не от проводки. По крайней мере, так считает вахтёр.',
  'Тот, кто не боится молчать на сцене, уже наполовину победил зал.',
  'Окно напротив театра гаснет ровно тогда, когда заканчивается эфир.'
 ];let factIndex=rand(0,facts.length-1);
 function setRandomIds(){const protocol=rand(100,999),room=rand(100,999);$('protocol-number').textContent=protocol;$('room-number').textContent=room;$('audience-count').textContent=rand(684,4892).toLocaleString('ru-RU');$('file-number').textContent=`${rand(100,999)}-${rand(100,999)}`}
 let swapTimer,openTimer;
 function show(id){const waves=$('waves');clearTimeout(swapTimer);clearTimeout(openTimer);waves.classList.add('closed');window.VOCFx?.fly();
 swapTimer=setTimeout(()=>{document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$(id).classList.add('active');document.body.classList.toggle('lobby',id==='home-screen'||id==='result-screen');document.body.classList.toggle('prep',id==='permission-screen');window.scrollTo(0,0);openTimer=setTimeout(()=>waves.classList.remove('closed'),850)},650)}
 document.querySelector('.wordmark').addEventListener('click',e=>{e.preventDefault();if(liveStarted){if(!confirm('Эфир ещё идёт. Завершить его и вернуться на главную?'))return;finishBroadcast()}show('home-screen')});
 $('start-button').addEventListener('click',()=>show('permission-screen'));$('back-home').addEventListener('click',()=>show('home-screen'));
 const pad=n=>String(n).padStart(2,'0');
 const airNumber=()=>{$('air-number').textContent=String(rand(1,999)).padStart(3,'0')};airNumber();
 function renderFact(){$('random-fact').textContent=facts[factIndex];$('fact-index').textContent='№ '+pad(factIndex+1)}
 let factBusy=false;
 $('next-fact').addEventListener('click',async()=>{if(factBusy||facts.length<2)return;factBusy=true;
  const els=[$('random-fact'),$('fact-index')];
  const out=els.map(el=>el.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-8px)'}],{duration:220,fill:'forwards'}));
  await Promise.all(out.map(a=>a.finished));
  let next=factIndex;while(next===factIndex)next=rand(0,facts.length-1);factIndex=next;renderFact();airNumber();
  out.forEach(a=>a.cancel());
  els.forEach(el=>el.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'}));
  factBusy=false});
 renderFact();
 $('grant-button').addEventListener('click',async()=>{const msg=$('permission-message');msg.textContent='Запрашиваем доступ к микрофону...';try{audio=new VOCAudioCapture(onAudioFrame);await audio.start();startBroadcast()}catch(e){msg.textContent=e.message||'Не удалось получить доступ к микрофону.';audio?.stop();audio=null}});
 function startBroadcast(){elapsed=0;liveStarted=true;lastReactionAt=0;analyzer=new VOCVoiceAnalyzer();analyzer.start();speech=new VOCSpeechCapture((text,finalText,interim)=>{const shown=text||'';$('transcript').textContent=shown||'Голос слышен. Распознавание подбирает слова…';const count=shown.trim()?shown.trim().split(/\s+/).filter(Boolean).length:0;$('word-count').textContent=count;analyzer.addWords(finalText||shown);$('tempo-source').textContent=count?'ТЕМП: ПО ТЕКСТУ':'ТЕМП: ПО ГОЛОСУ'},status=>{$('transcript-status').textContent=status});speech.start();$('transcript-status').textContent=speech.supported?'ЗАПУСК РАСПОЗНАВАНИЯ':'АНАЛИЗ БЕЗ ТЕКСТА';$('transcript').textContent='Слушаем… начинай говорить.';$('word-count').textContent='0';$('reaction-feed').innerHTML='<div class="feed-empty">Зал ожидает твоего первого слова…</div>';$('live-prompt').textContent='Первые 8 секунд — калибровка твоего обычного голоса.';$('voice-state').textContent='КАЛИБРОВКА';$('timer').textContent='01:15';$('timer-progress').style.width='100%';show('live-screen');VOCReactions.setDifficulty($('difficulty').value);VOCReactions.emit('welcome');timer=setInterval(()=>{elapsed++;const left=Math.max(0,DURATION-elapsed);$('timer').textContent=`${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')}`;$('timer-progress').style.width=(left/DURATION*100)+'%';$('timer').style.setProperty('--timer-progress',(elapsed/DURATION));$('timer').classList.toggle('timer-warning',left<=15);if(left===0)finishBroadcast()},1000)}
 function setMetric(id,value,ratio){$(id).textContent=value;const tile=$(id).closest('.metric-tile');if(!tile)return;tile.style.setProperty('--metric-fill',Math.max(0,Math.min(1,ratio)));tile.classList.toggle('metric-strong',ratio>.62);tile.classList.toggle('metric-soft',ratio<.25)}
 function onAudioFrame({rms,pitch,now}){if(!liveStarted)return;const m=analyzer.update(rms,pitch,now);if((!speech?.supported||!Number($('word-count').textContent))&&m.estimatedWords>0){$('word-count').textContent='≈ '+m.estimatedWords;$('tempo-source').textContent='ТЕМП: ОЦЕНКА ПО ГОЛОСУ'}frameLevel=m.level/100;window.VOCLive={level:frameLevel,voiced:m.voiced,calibrating:m.calibrating};$('visualizer-wrap').style.setProperty('--voice-level',frameLevel);$('voice-state').textContent=m.calibrating?'КАЛИБРОВКА':m.voiced?'ТВОЙ ГОЛОС':'ЗАЛ СЛУШАЕТ';$('live-prompt').textContent=m.calibrating?'Система определяет твой базовый уровень голоса.':m.voiced?'Продолжай. Публика оценивает подачу.':'Пауза тоже часть выступления.';setMetric('metric-volume',Math.round(m.level)+'%',m.level/70);setMetric('metric-pitch',m.pitch?Math.round(m.pitch)+' Hz':'—',m.pitch?Math.min(1,m.pitch/320):0);setMetric('metric-tempo',Math.round(m.wordsPerMinute)+' WPM',m.wordsPerMinute/190);setMetric('metric-pauses',m.pauseCount,m.pauseCount/5);if(m.calibrating){$('tempo-source').textContent='КАЛИБРОВКА БАЗОВОГО ТЕМПА'}else if(!$('word-count').textContent||$('word-count').textContent==='0'){$('tempo-source').textContent='ОЦЕНКА ПО РИТМУ ГОЛОСА'}
  const intensity=Math.max(0,Math.min(1,(m.level/70)*.55+(m.wordsPerMinute/190)*.45));document.querySelectorAll('.axis-row').forEach((el,i)=>{const val=[m.level/100,m.pitch/350,m.wordsPerMinute/200,m.activeRatio][i]||0;el.style.setProperty('--live-strength',Math.min(1,val));el.classList.toggle('axis-lit',val>.48);el.classList.toggle('axis-hot',val>.72)});$('visualizer-wrap').style.setProperty('--voice-glow',intensity);
  if(now-lastReactionAt>7000&&!m.calibrating){let type=null;const difficulty=$('difficulty').value;const factor=difficulty==='hard'||difficulty==='insane'?1.25:difficulty==='easy'?.78:1;if(m.level>42*factor&&m.wordsPerMinute>78*factor)type='laugh';else if(!m.voiced&&m.pauseCount>0&&now-analyzer.lastSpeech>2200)type='silence';else if(analyzer.pitchJumps>3)type='pitch';else if(m.wordsPerMinute>52&&m.wordsPerMinute<155&&m.voiced)type='steady';else if(m.pauseCount>1)type='pause';if(type){VOCReactions.emit(type);lastReactionAt=now}}drawVisualizer(rms,pitch)}
 function drawVisualizer(rms,pitch){const canvas=$('visualizer'),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);const cx=w/2,cy=h/2;for(let i=0;i<80;i++){const angle=i/80*Math.PI*2,wave=Math.sin(i*.55+performance.now()*.003)*7,len=22+Math.min(1,rms*22)*92+wave;const x1=cx+Math.cos(angle)*75,y1=cy+Math.sin(angle)*75,x2=cx+Math.cos(angle)*(75+len),y2=cy+Math.sin(angle)*(75+len);ctx.strokeStyle=i%4===0?'rgba(190,224,145,.95)':'rgba(172,130,200,.65)';ctx.lineWidth=i%4===0?3:2;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}}
 window.addEventListener('voc:reaction',e=>{const feed=$('reaction-feed');if(feed.querySelector('.feed-empty'))feed.innerHTML='';const item=document.createElement('div');item.className='reaction-item';const label=document.createElement('small');label.textContent='РЕАКЦИЯ ЗАЛА · '+rand(10,99);const text=document.createElement('span');text.textContent=e.detail.message;item.append(label,text);feed.append(item);while(feed.children.length>7)feed.firstElementChild.remove()});
 $('difficulty').addEventListener('change',e=>VOCReactions.setDifficulty(e.target.value));
 $('end-button').addEventListener('click',()=>finishBroadcast());function finishBroadcast(){if(!liveStarted)return;liveStarted=false;clearInterval(timer);speech?.stop();audio?.stop();audio=null;const score=analyzer.score();latestScore=score;const transcript=$('transcript').textContent;const count=VOCStorage.saveRound({...score,transcript,createdAt:new Date().toISOString()});VOCCard.render(score);$('history-count').textContent=count+' сохранено';show('result-screen')}
 $('replay-button').addEventListener('click',()=>{latestScore=null;setRandomIds();$('timer').textContent='01:15';$('timer-progress').style.width='100%';show('permission-screen')});
 document.querySelectorAll('[data-adjust]').forEach(btn=>btn.addEventListener('click',()=>{if(!latestScore)return;const key=btn.dataset.adjust;latestScore[key]=Math.max(0,Math.min(100,latestScore[key]+Number(btn.dataset.delta)));latestScore.cheated=true;VOCCard.render(latestScore,true)}));
 $('share-button').addEventListener('click',async()=>{if(!latestScore)return;const status=$('share-status');status.textContent='Создаём карточку...';try{const blob=await VOCCard.share(latestScore);if(!blob)throw new Error('Не удалось создать изображение');const file=new File([blob],'golos-haosa.png',{type:'image/png'});if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Мой результат — Голос Хаоса',text:'Вот мой голосовой профиль. А какой будет у тебя?'})}else{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='golos-haosa.png';a.click();URL.revokeObjectURL(url);status.textContent='Карточка сохранена на устройство.'}}catch(e){if(e.name!=='AbortError')status.textContent='Не удалось поделиться. Попробуй ещё раз.'}});
 $('clear-data').addEventListener('click',()=>{if(confirm('Удалить историю всех эфиров на этом устройстве?')){VOCStorage.clear();$('history-count').textContent='0 сохранено'}});$('history-count').textContent=VOCStorage.count()+' сохранено';setRandomIds();
 if('serviceWorker'in navigator&&location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('SW registration failed',e)))}
})();

(()=>{
 const dots=document.querySelectorAll('.mic-emblem span, .core-dot');
 document.addEventListener('mousemove',e=>dots.forEach(dot=>{
  const ring=dot.closest('.mic-emblem')||dot.closest('.visualizer-wrap').querySelector('.ring-one');
  if(!ring.offsetWidth)return;
  const r=ring.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
  const angle=Math.atan2(dy,dx),dist=Math.min(Math.hypot(dx,dy)/6,ring.offsetWidth/2-dot.offsetWidth/2-6);
  dot.style.translate=`${Math.cos(angle)*dist}px ${Math.sin(angle)*dist}px`;
 }));
 document.documentElement.addEventListener('mouseleave',()=>dots.forEach(d=>d.style.translate='0px 0px'));
})();

(()=>{
 const jokes=['ПОЧЕМУ ТАК СЕРЬЁЗНО?','ОДИН ПЛОХОЙ ДЕНЬ МЕНЯЕТ ВСЁ','УЛЫБНИСЬ, ГОРОД СМОТРИТ','ХАОС — ЭТО ТОЖЕ ИСКУССТВО','ВСЁ ДЕЛО В ПРАВИЛЬНОМ ТОНЕ','СМЕЙСЯ ПОСЛЕДНИМ','ШУТКУ ПОЙМУТ НЕ ВСЕ','ЗАНАВЕС — ЭТО ТОЛЬКО НАЧАЛО'];
 const el=document.getElementById('joke');let i=Math.floor(Math.random()*jokes.length),busy=false;
 el.textContent=jokes[i];
 el.addEventListener('click',async()=>{if(busy)return;busy=true;
  const out=el.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'});await out.finished;
  i=(i+1+Math.floor(Math.random()*(jokes.length-1)))%jokes.length;el.textContent=jokes[i];
  out.cancel();el.animate([{opacity:0},{opacity:1}],{duration:300});busy=false});
})();
