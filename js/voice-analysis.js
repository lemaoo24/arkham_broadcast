(() => {
 const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,n));
 class VoiceAnalyzer{
  constructor(){this.samples=[];this.baseline=[];this.lastSpeech=0;this.wordCount=0;this.startedAt=0;this.pauseCount=0;this.lastLevel=0;this.lastPitch=0;this.pitchJumps=0;this.pitchSamples=[];this.speechFrames=0;this.silenceFrames=0;this.lastPauseAt=0;this.syllablePeaks=0;this.lastPeakAt=0;this.envelope=0;this.prevEnvelope=0;this.calibrationDone=false}
  start(){this.startedAt=performance.now();this.samples=[];this.baseline=[];this.speechFrames=0;this.silenceFrames=0;this.pauseCount=0;this.pitchJumps=0;this.pitchSamples=[];this.lastSpeech=0;this.lastPauseAt=0;this.lastPitch=0;this.wordCount=0;this.syllablePeaks=0;this.lastPeakAt=0;this.envelope=0;this.prevEnvelope=0;this.calibrationDone=false}
  addWords(text){const words=(text||'').trim().split(/\s+/).filter(Boolean).length;this.wordCount=Math.max(this.wordCount,words)}
  update(rms,pitch,now){const level=clamp(rms*520,0,100), voiced=level>6.5, elapsedMs=now-this.startedAt;
   this.envelope=this.envelope*.72+level*.28;
   if(voiced){this.speechFrames++;this.lastSpeech=now;if(this.lastLevel<=6.5&&this.lastPauseAt&&now-this.lastPauseAt>650)this.pauseCount++;if(pitch>0){if(this.lastPitch&&Math.abs(pitch-this.lastPitch)>38)this.pitchJumps++;this.lastPitch=pitch;this.pitchSamples.push(pitch)}}else{this.silenceFrames++;if(this.lastSpeech&&now-this.lastSpeech>700)this.lastPauseAt=now}
   // Approximate syllable rhythm from energy peaks; this keeps tempo alive even when browser speech recognition is unavailable.
   if(voiced&&this.envelope>this.prevEnvelope+1.15&&now-this.lastPeakAt>210){this.syllablePeaks++;this.lastPeakAt=now}
   this.prevEnvelope=this.envelope;
   const sample={level,pitch,voiced};this.samples.push(sample);if(this.samples.length>1400)this.samples.shift();if(elapsedMs<8000)this.baseline.push(sample);else this.calibrationDone=true;this.lastLevel=level;
   const mins=Math.max(.08,elapsedMs/60000),estimatedWords=Math.round(this.syllablePeaks/1.55),tempoWords=this.wordCount||estimatedWords;
   const wordsPerMinute=tempoWords/mins,activeRatio=this.speechFrames/Math.max(1,this.speechFrames+this.silenceFrames);
   return {level,pitch,wordsPerMinute,activeRatio,pauseCount:this.pauseCount,voiced,calibrating:elapsedMs<8000,estimatedWords,hasTranscript:this.wordCount>0};
  }
  score(){const spoken=this.samples.filter(s=>s.voiced),avg=(a,k)=>a.length?a.reduce((s,x)=>s+(x[k]||0),0)/a.length:0;const base=avg(this.baseline.filter(s=>s.voiced),'level')||10;const volume=avg(spoken,'level'),pitch=avg(spoken.filter(s=>s.pitch>0),'pitch');const pitchStd=this.pitchSamples.length>1?Math.sqrt(this.pitchSamples.reduce((a,x)=>a+(x-pitch)**2,0)/this.pitchSamples.length):0;const duration=Math.max(1,(performance.now()-this.startedAt)/60000),estimatedWords=Math.round(this.syllablePeaks/1.55),words=this.wordCount||estimatedWords,wpm=words/duration,active=this.speechFrames/Math.max(1,this.speechFrames+this.silenceFrames),pauseRate=this.pauseCount/duration;
   const relativeVolume=base?volume/base:1;
   const chaos=clamp(38+(relativeVolume-1)*25+(this.pitchJumps/Math.max(1,spoken.length/30))*12);
   const irony=clamp(22+pitchStd*.34+this.pitchJumps*1.7);
   const theatre=clamp(18+wpm*.38+pauseRate*9+Math.max(0,1-active)*24);
   const control=clamp(78-Math.abs(wpm-125)*.32-Math.abs(active-.68)*55-pauseRate*6);
   return {chaos:Math.round(chaos),irony:Math.round(irony),theatre:Math.round(theatre),control:Math.round(control),volume:Math.round(volume),pitch:Math.round(pitch),wpm:Math.round(wpm),pauses:this.pauseCount,words,duration:Math.round(duration*60),transcriptAvailable:this.wordCount>0,estimatedWords};
  }
 }
 window.VOCVoiceAnalyzer=VoiceAnalyzer;
})();
