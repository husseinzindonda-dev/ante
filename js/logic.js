// Pure game logic: no DOM, so it can be tested with Node.
export const SECS=30,PTS=10,MAX=1260;
export const BASE=n=>n<=1?10:n===2?7:5;

export const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
export const lev=(a,b)=>{const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return m[b.length]};

// Correct if it matches an accepted answer exactly, or is one letter off for answers of six or more letters.
export function isCorrect(w,answers){const exact=answers.includes(w);const close=!exact&&answers.some(a=>a.length>=6&&w.length>=a.length-1&&lev(w,a)<=1);return {ok:exact||close,close}}

/* Wordle-style marks against the closest accepted answer, guesses may be any length */
export function mark(guess,ans){const t=ans.reduce((b,a)=>lev(guess,a)<lev(guess,b)?a:b);const m=[...guess].map(()=>'X'),pool={};
 for(let i=0;i<guess.length;i++){if(guess[i]===t[i])m[i]='G';else pool[t[i]]=(pool[t[i]]||0)+1}
 for(let i=0;i<guess.length;i++){if(m[i]==='G')continue;if(pool[guess[i]]){m[i]='Y';pool[guess[i]]--}}
 const hint=guess.length<t.length?'Too short':guess.length>t.length?'Too long':'Right length, wrong word';return {m,hint}}
