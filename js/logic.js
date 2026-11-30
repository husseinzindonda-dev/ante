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
 for(let i=t.length;i<guess.length;i++){}
 for(let i=0;i<guess.length;i++){if(m[i]==='G')continue;if(pool[guess[i]]){m[i]='Y';pool[guess[i]]--}}
 const hint=guess.length<t.length?'Too short':guess.length>t.length?'Too long':'Right length, wrong word';return {m,hint}}

// Sample distributions until real players exist.
const CUM=[0,9,24,46,68,86,96];
const OFF=[0,4,-3,2,-2,5];
export const pctCat=(i,n)=>Math.max(1,Math.min(99,CUM[n]+(n?OFF[i]:0)));
const erf=x=>{const t=1/(1+.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x>=0?y:-y};
const MIX=[[.72,400,170],[.28,760,170]];
export const pdf=x=>MIX.reduce((a,[w,m,sd])=>a+w*Math.exp(-((x-m)**2)/(2*sd*sd))/(sd*Math.sqrt(2*Math.PI)),0);
const cdf=x=>MIX.reduce((a,[w,m,sd])=>a+w*.5*(1+erf((x-m)/(sd*Math.SQRT2))),0);
export const pctAll=p=>Math.max(1,Math.min(99,Math.round(cdf(p)*100)));
