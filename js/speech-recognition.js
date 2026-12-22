(() => {
 class SpeechCapture{
  constructor(onText,onStatus){this.onText=onText;this.onStatus=onStatus;this.recognition=null;this.supported=!!(window.SpeechRecognition||window.webkitSpeechRecognition);this.finalText='';this.interimText='';this.active=false;this.restartTimer=null}
  start(){if(!this.supported){this.onStatus?.('РАСПОЗНАВАНИЕ НЕДОСТУПНО · ТЕМП АНАЛИЗИРУЕТСЯ ПО ГОЛОСУ');return false}const SR=window.SpeechRecognition||window.webkitSpeechRecognition;this.recognition=new SR();this.recognition.lang='ru-RU';this.recognition.continuous=true;this.recognition.interimResults=true;this.recognition.maxAlternatives=1;
   this.recognition.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const text=(e.results[i][0]?.transcript||'').trim();if(e.results[i].isFinal){this.finalText+=(text+' ')}else interim+=text+' '}this.interimText=interim.trim();this.onText?.((this.finalText+' '+this.interimText).trim(),this.finalText.trim(),this.interimText)};
   this.recognition.onerror=e=>{const denied=['not-allowed','service-not-allowed'].includes(e.error);this.onStatus?.(denied?'ДОСТУП К РЕЧИ ЗАПРЕЩЁН':'СЛУШАЕМ ГОЛОС · '+e.error.toUpperCase())};
   this.recognition.onend=()=>{if(this.active){clearTimeout(this.restartTimer);this.restartTimer=setTimeout(()=>{if(this.active)try{this.recognition.start()}catch{}},250)}};
   this.active=true;try{this.recognition.start();this.onStatus?.('РАСПОЗНАВАНИЕ АКТИВНО');return true}catch{this.onStatus?.('АНАЛИЗ ГОЛОСА БЕЗ ТЕКСТА');return false}}
  stop(){this.active=false;clearTimeout(this.restartTimer);try{this.recognition?.stop()}catch{}}
 }
 window.VOCSpeechCapture=SpeechCapture;
})();
