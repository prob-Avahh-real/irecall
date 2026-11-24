const EMOJIS = ['🍎','🚀','🐶','🌟','🎵','🏀','💡','🧩','🍀','🎯','🌈','🍰','🐱','⚽️','🚲','🎲','🔑','📚'];

const boardEl = document.getElementById('board');
const movesEl = document.getElementById('moves');
const timerEl = document.getElementById('timer');
const bestEl = document.getElementById('best');
const restartBtn = document.getElementById('restart');
const difficultySel = document.getElementById('difficulty');

let deck = [];
let first = null;let second = null;let lock = false;let moves=0;let matches=0;let totalPairs=8;let timer=0;let timerId=null;let started=false;

function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

function buildDeck(pairs){const pool=EMOJIS.slice(0);shuffle(pool);const chosen=pool.slice(0,pairs);const d=shuffle([...chosen,...chosen]);return d}

function render(){boardEl.innerHTML='';deck.forEach((sym,idx)=>{
  const card=document.createElement('div');card.className='card';card.dataset.index=idx;
  const inner=document.createElement('div');inner.className='inner';
  const front=document.createElement('div');front.className='face front';front.textContent=sym;
  const back=document.createElement('div');back.className='face back';back.textContent='?';
  inner.appendChild(front);inner.appendChild(back);card.appendChild(inner);
  card.addEventListener('click',()=>onCardClick(card,idx));
  boardEl.appendChild(card);
});updateStats();}

function startTimer(){if(timerId) return;timerId=setInterval(()=>{timer++;timerEl.textContent=timer+'s'},1000)}
function stopTimer(){clearInterval(timerId);timerId=null}

function onCardClick(card,idx){if(lock) return;if(card.classList.contains('matched')||card.classList.contains('flipped')) return;
  if(!started){started=true;startTimer()}
  card.classList.add('flipped');
  if(!first){first={card,idx};return}
  second={card,idx};moves++;updateStats();lock=true;
  if(deck[first.idx]===deck[second.idx]){setTimeout(()=>{first.card.classList.add('matched');second.card.classList.add('matched');matches++;resetSelection();if(matches===totalPairs)onWin()},300)}else{setTimeout(()=>{first.card.classList.remove('flipped');second.card.classList.remove('flipped');resetSelection()},700)}
}

function resetSelection(){first=null;second=null;lock=false}

function updateStats(){movesEl.textContent=moves;timerEl.textContent=timer+'s';const key='mem_best_'+totalPairs;const best=localStorage.getItem(key);bestEl.textContent=best?best:'—'}

function onWin(){stopTimer();const score=Math.max(0, 1000 - moves*10 - timer*5);const key='mem_best_'+totalPairs;const prev=localStorage.getItem(key);if(!prev||score>Number(prev)){localStorage.setItem(key,String(score));bestEl.textContent=score}setTimeout(()=>alert('恭喜，你完成了！得分：'+score),200)}

function restart(){stopTimer();timer=0;moves=0;matches=0;started=false;lock=false;first=null;second=null;totalPairs=Number(difficultySel.value);deck=buildDeck(totalPairs);render()}

restartBtn.addEventListener('click',restart);
difficultySel.addEventListener('change',restart);

// init
restart();
