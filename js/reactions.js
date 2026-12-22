(() => {
 const lines={
  laugh:['Зал взрывается смехом!','На заднем ряду кто-то не удержался.','Вот это уже похоже на настоящее представление.','Смех прокатился по залу волной.'],
  silence:['В зале повисла напряжённая тишина.','Ни звука. Даже охрана перестала двигаться.','Публика ждёт. Не заставляй её ждать слишком долго.'],
  pitch:['Он снова меняет интонацию!','Голос пошёл по совершенно неожиданной траектории.','Интересный поворот. Зал это заметил.'],
  steady:['Хм. Он держит себя в руках.','Уверенная подача. Ни одного лишнего движения.','Совет отмечает последовательность выступления.'],
  pause:['Пауза зафиксирована. Зал затаил дыхание.','Ты умеешь заставить их ждать.','Тишина становится частью твоего выступления.'],
  welcome:['Первый голос прорезал тишину.','Внимание зала теперь твоё.','Протокол открыт. Выступление началось.'],
  applause:['Несколько рядов отвечают аплодисментами.','Зал признаёт сильный момент.'],
  heckle:['С заднего ряда раздаётся недовольный возглас.','Кто-то в зале явно не согласен.']
 };
 let last='',difficulty='normal';function pick(arr){const options=arr.filter(x=>x!==last);last=options[Math.floor(Math.random()*options.length)]||arr[0];return last}
 window.VOCReactions={setDifficulty(v){difficulty=v},emit(type){let pool=lines[type]||lines.steady;if(difficulty==='easy'&&Math.random()>.5)pool=lines.applause;if((difficulty==='hard'||difficulty==='insane')&&Math.random()>.55)pool=lines.heckle;const message=pick(pool);window.dispatchEvent(new CustomEvent('voc:reaction',{detail:{type,message}}));if(['laugh','welcome','applause','heckle'].includes(type))document.body.classList.add('glitching');setTimeout(()=>document.body.classList.remove('glitching'),550);return message}};
})();
