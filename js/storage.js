(() => {
  const KEY = 'voiceOfChaos.v1';
  window.VOCStorage = {
    load(){try{return JSON.parse(localStorage.getItem(KEY))||{rounds:[]}}catch{return {rounds:[]}}},
    saveRound(round){const data=this.load();data.rounds.unshift(round);data.rounds=data.rounds.slice(0,12);try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){console.warn('Storage unavailable',e)}return data.rounds.length},
    clear(){localStorage.removeItem(KEY)},
    count(){return this.load().rounds.length}
  };
})();
