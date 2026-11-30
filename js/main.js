import {CATEGORIES as C,LEVELS as LVL} from './questions.js';
import {SECS,PTS,MAX,BASE,norm,lev,isCorrect,mark,pctCat,pdf,pctAll} from './logic.js';
import {au,SFX,toggleMuted} from './sound.js';

const CHIP={6:'#ff4747',5:'#ffd23f',4:'#2f8cff',3:'#fffdf8',2:'#ff5ca8',1:'#7b5cff'};
const chip=(n,sz=40)=>{const c=CHIP[n],dk=(n==3||n==5)?'#141217':'#fff';let d='';for(let i=0;i<8;i++){const a=i*Math.PI/4,x=20+Math.cos(a)*14.5,y=20+Math.sin(a)*14.5;d+=`<rect x="${x-1.6}" y="${y-3.2}" width="3.2" height="6.4" rx="1" fill="${n==3?'#ff4747':'#fff'}" transform="rotate(${i*45+90} ${x} ${y})"/>`}
return `<svg class="chip" width="${sz}" height="${sz}" viewBox="0 0 42 42" aria-label="${n} chip"><circle cx="22" cy="22" r="18.5" fill="#141217"/><circle cx="20" cy="20" r="18" fill="${c}" stroke="#141217" stroke-width="2.5"/>${d}<circle cx="20" cy="20" r="10" fill="${c}" stroke="#141217" stroke-width="2"/><text x="20" y="25.5" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="15" fill="${dk}">${n}</text></svg>`};
let distRO=null;
function drawDist(sv,you){const W=sv.clientWidth,H=sv.clientHeight;if(!W||!H)return;const L=12,R=12,T=34,B=30,X=v=>L+v/MAX*(W-L-R);
 const N=120,pts=[];let top=0;for(let i=0;i<=N;i++){const v=i/N*MAX,d=pdf(v);pts.push([v,d]);if(d>top)top=d}
 const Y=d=>H-B-d/top*(H-T-B);
 const line=pts.map(([v,d],i)=>`${i?'L':'M'}${X(v).toFixed(1)},${Y(d).toFixed(1)}`).join('');
 const area=`${line}L${X(MAX)},${H-B}L${X(0)},${H-B}Z`;
 const left=pts.filter(([v])=>v<=you);const la=left.length?`${left.map(([v,d],i)=>`${i?'L':'M'}${X(v).toFixed(1)},${Y(d).toFixed(1)}`).join('')}L${X(you)},${Y(pdf(you))}L${X(you)},${H-B}L${X(0)},${H-B}Z`:'';
 const peak=pts.reduce((a,b)=>b[1]>a[1]?b:a);const yx=X(you),anchor=yx>W-70?'end':yx<70?'start':'middle';
 const ticks=(W<520?[0,600,1260]:[0,300,600,900,1260]).map(v=>`<text x="${X(v)}" y="${H-8}" text-anchor="${v===0?'start':v===MAX?'end':'middle'}" class="ax">${fmt(v)}</text>`).join('');
 sv.innerHTML=`<path d="${area}" fill="var(--key)"/>${la?`<path d="${la}" fill="var(--cat)" opacity=".9"/>`:''}<path d="${line}" fill="none" stroke="var(--edge)" stroke-width="3" stroke-linejoin="round"/><line x1="${L}" x2="${W-R}" y1="${H-B}" y2="${H-B}" stroke="var(--edge)" stroke-width="3"/>
 ${Math.abs(X(peak[0])-yx)>90?`<text x="${X(peak[0])}" y="${Y(peak[1])+26}" text-anchor="middle" class="lbl">Most players</text>`:""}
 <line x1="${yx}" x2="${yx}" y1="${T-6}" y2="${H-B}" stroke="var(--edge)" stroke-width="3"/><circle cx="${yx}" cy="${Y(pdf(you))}" r="7" fill="var(--card)" stroke="var(--edge)" stroke-width="3"/>
 <text x="${yx}" y="${T-12}" text-anchor="${anchor}" class="you">You \u00B7 ${fmt(you)}</text>${ticks}`}
const FR=[['Tari',980],['Maya',820],['Jon',610],['Ade',450],['Sam',300]];
const fresh=()=>({ph:'bet',ci:0,qi:0,bets:Array(6).fill(0),res:C.map(()=>[]),typed:'',gs:[],end:0,last:null,hint:null,hq:false});
let S=fresh(),tok=0,lastSec=99;
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(_){}};
const g=document.getElementById('game');
const avail=()=>[6,5,4,3,2,1].filter(n=>!S.bets.includes(n));
const catPts=i=>S.res[i].reduce((a,r)=>a+(r&&r.ok?r.p:0),0)*S.bets[i];
const total=()=>C.reduce((a,_,i)=>a+catPts(i),0);
const fmt=n=>n.toLocaleString('en-US');
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function paint(){const c=C[Math.min(S.ci,5)],r=document.documentElement.style;r.setProperty('--cat',c.c);r.setProperty('--catk',c.k)}
function cats(){document.getElementById('cats').innerHTML=C.map((c,i)=>{const dn=i<S.ci||S.ph==='done';const st=S.ph==='done'?'':i===S.ci?'now':i>S.ci?'later':'';return `<div class="ct ${st}" style="background:${c.c};color:${c.k}"><span>${c.t}</span><span>${S.bets[i]?chip(S.bets[i],22):'<i></i>'}<span>${dn?fmt(catPts(i)):''}</span></span></div>`}).join('')}
function lb(){const rows=FR.slice();if(S.ph==='done')rows.push(['You',total()]);rows.sort((a,b)=>b[1]-a[1]);
 document.getElementById('lb').innerHTML=rows.map((r,i)=>`<tr class="${r[0]==='You'?'me':''}"><td>${i+1}. ${r[0]}</td><td class="s">${fmt(r[1])}</td></tr>`).join('')+(S.ph==='done'?'':`<tr class="me"><td>You</td><td class="s">${fmt(total())} so far</td></tr>`);
 document.getElementById('score').textContent=fmt(total())}

function bet(){const c=C[S.ci],left=avail();
 g.innerHTML=`<span class="tag">Category ${S.ci+1} of 6</span><h2 style="margin-top:10px">${c.t}</h2><p class="lead">${left.length>1?'Six questions. Your chip multiplies every right answer. Big chip on your strongest category, small chip where you’re guessing.':`Last category. Your final chip goes on ${c.t}.`}</p>
 <div class="rack">${left.map(n=>`<button data-c="${n}" aria-label="Bet ${n}">${chip(n,60)}<small>worth up to ${n*60}</small></button>`).join('')}</div>`}

const tl=(s,cls,delay)=>`<div class="tiles">${[...s].map((ch,i)=>ch===' '?'<div class="sp"></div>':`<div class="t ${cls?cls[i]:''}" style="animation-delay:${delay?i*70:0}ms">${esc(ch)}</div>`).join('')}</div>`;
function head(c,b){return `<div class="rhead"><div><span class="tag">${c.t}</span><div class="pips">${c.q.map((_,i)=>{const r=S.res[S.ci][i];return `<i class="${r?(r.ok?'y':'n'):(i===S.qi?'c':'')}"></i>`}).join('')}</div></div><div class="mult">${chip(b,44)}<span>×${b}</span></div></div>`}
const keyState=()=>{const k={},rank={G:3,Y:2,X:1};S.gs.forEach(g=>[...g.w].forEach((ch,i)=>{const v=g.m[i];if(!k[ch]||rank[v]>rank[k[ch]])k[ch]=v}));return k};
const KB=['qwertyuiop','asdfghjkl','zxcvbnm'];
function kb(){const ks=keyState();return `<div class="kb">${KB.map((r,i)=>`<div class="kr">${i===2?'<button class="k w go" data-k="enter">Enter</button>':''}${[...r].map(ch=>`<button class="k ${ks[ch]||''}" data-k="${ch}">${ch}</button>`).join('')}${i===2?'<button class="k w" data-k="back" aria-label="Delete">Del</button>':''}</div>`).join('')}<div class="kr"><button class="k space" data-k="space">Space</button></div></div>`}
function inputRow(){return S.typed?`${tl(S.typed)}<span class="caret"></span>`:'<span class="caret"></span><span class="ph">Type your answer</span>'}

function q(){const c=C[S.ci],[qt,A]=c.q[S.qi],b=S.bets[S.ci];
 g.innerHTML=head(c,b)+`<div class="clock"><div class="bar" id="bar"><i style="width:100%"></i></div><span class="secs" id="secs">${SECS}</span></div>
 <div class="lvl l${S.qi>>1}">${LVL[S.qi]} \u00B7 first guess 10, second 7, later 5</div><p class="q">${qt}</p>${S.hq?`<div class="hintchip">Starts with ${A[0][0].toUpperCase()}</div>`:''}<div class="guesses">${S.gs.map((x,j)=>`<div class="gr">${tl(x.w,x.m,j===S.gs.length-1)}<span class="hint">${x.hint}</span></div>`).join('')}</div>
 <div class="input" id="inp">${inputRow()}</div>
 <div class="row" style="margin-top:10px"><button class="ghost" id="pass">Pass</button><button class="ghost" id="hint" ${S.hint!==null?'disabled':''}>${S.hq?'Hint used':S.hint!==null?'Hint used today':'Hint: first letter'}</button><span class="hint">${S.gs.length?`${S.gs.length} guess${S.gs.length>1?'es':''} so far`:S.hint===null?'One hint per day, it halves the points':'No limit on guesses'}</span></div>${kb()}`}

function ans(){const c=C[S.ci],[qt,A,fact]=c.q[S.qi],b=S.bets[S.ci],r=S.last,n=S.gs.length;
 const rows=S.gs.slice(-3).map((x,j,arr)=>{const lastOk=r.ok&&j===arr.length-1;return `<div class="gr">${tl(x.w,lastOk?[...x.w].map(()=>'G'):x.m,j===arr.length-1)}${lastOk?'':`<span class="hint">${x.hint}</span>`}</div>`}).join('');
 g.innerHTML=head(c,b)+`<div class="clock"><div class="bar"><i style="width:${r.ok?Math.max(0,r.left/SECS/10):0}%"></i></div><span class="secs">${r.ok?Math.ceil(r.left/1000):0}</span></div>
 <p class="q">${qt}</p><div class="guesses">${rows}${r.ok?'':`<div class="gr">${tl(A[0],[...A[0]].map(()=>'ans'),true)}<span class="hint">The answer</span></div>`}</div>
 <div class="res ${r.ok?'y':'n'}">${r.ok?`<span class="plus">+${r.p*b}</span>${r.close?'Close enough, that counts. ':''}${n===1?'First guess, full 10':`${n} guesses, ${BASE(n)} points`}${r.hint?', halved by the hint':''} \u00D7 ${b}.`:(r.pass?'Passed.':'Time’s up.')}</div>
 <div class="fact"><b>Did you know?</b> ${fact}</div>
 <div class="row"><button class="btn" id="next">${S.qi<5?'Next question':'Category result'}</button><span class="hint">or press Enter</span></div>`;tok++}

function sum(){const c=C[S.ci],n=S.res[S.ci].filter(r=>r.ok).length,b=S.bets[S.ci],bp=S.res[S.ci].reduce((a,r)=>a+(r.ok?r.p:0),0);
 g.innerHTML=`<span class="tag">${c.t} complete</span><h2 style="margin-top:10px">${n===6?'Clean sweep.':n>=4?'Strong round.':n>=2?'Some points on the board.':'Rough one.'}</h2>
 <div class="sum"><div><b>${n}/6</b><small>correct</small></div><div><b>×${b}</b><small>your chip</small></div><div><b>${fmt(catPts(S.ci))}</b><small>of ${b*60} possible</small></div></div>
 <p class="lead">${bp} points from ${n} right answers × ${b} = ${fmt(catPts(S.ci))}</p><div class="beat"><b>Better than ${pctCat(S.ci,n)}%</b> of players in ${c.t} today</div>
 <div class="row"><button class="btn" id="cont">${S.ci<5?`On to ${C[S.ci+1].t}`:'Final results'}</button></div>`}

function done(){const t=total(),right=S.res.flat().filter(r=>r.ok).length,P=pctAll(t),fs='\u2007';
 const pad=v=>String(v).padStart(3,fs);
 const share=`ANTE #142 \u00B7 ${fmt(t)}/${fmt(MAX)} \u00B7 better than ${P}%\n`+C.map((c,i)=>`${S.res[i].map(r=>r.ok?'\u25A0':'\u25A1').join('')} x${S.bets[i]} ${pad(catPts(i))} ${c.s}`).join('\n');
 g.innerHTML=`<div class="big">${fmt(t)}<span> / ${fmt(MAX)}</span></div><p class="lead">${right} of 36 correct. Next Ante in <b id="cd"></b>.</p>
 <div class="bars">${C.map((c,i)=>{const n=S.res[i].filter(r=>r.ok).length;return `<div class="br"><span>${c.t}</span><div class="tk"><i style="width:${catPts(i)/360*100}%;background:${c.c}"></i></div><span class="v">${fmt(catPts(i))}</span><span class="pc">beat ${pctCat(i,n)}%</span></div>`}).join('')}</div>
 <div class="dist"><div class="dh"><h3>Better than ${P}% of players today</h3><span class="hint">${fmt(t)} points</span></div><div class="fig"><svg id="dsv" role="img" aria-label="Score distribution with your score marked"></svg></div></div>
 <div class="share" id="sh"></div><div class="row"><button class="btn" id="copy">Copy result</button><button class="ghost" id="again">Replay prototype</button></div><p class="note">Percentiles are simulated until real players exist.</p>`;
 document.getElementById('sh').textContent=share;g.dataset.share=share;cd();SFX.fan();
 const sv=document.getElementById('dsv');if(distRO)distRO.disconnect();distRO=new ResizeObserver(()=>drawDist(sv,t));distRO.observe(sv)}
function cd(){const el=document.getElementById('cd');if(!el)return;const n=new Date(),m=new Date(n);m.setHours(24,0,0,0);const s=Math.floor((m-n)/1000);el.textContent=`${Math.floor(s/3600)}h ${String(Math.floor(s%3600/60)).padStart(2,'0')}m`}

const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function side(){document.getElementById('wk').innerHTML=DAYS.map((d,i)=>`<div class="wd ${i===3?'on':''}"><i style="height:${14+i*7}px"></i><span>${d}</span></div>`).join('');
 const fin=S.ph==='done';const st=[['Played',41+(fin?1:0)],['Streak',`${12+(fin?1:0)} days`],['Best streak','19 days'],['Avg percentile',`${fin?Math.round((63*41+pctAll(total()))/42):63}%`]];
 document.getElementById('stats').innerHTML=st.map(([a,b])=>`<div><b>${b}</b><small>${a}</small></div>`).join('')}
function render(){paint();cats();({bet,q,ans,sum,done})[S.ph]();lb();side()}
function startQ(){S.ph='q';S.typed='';S.gs=[];S.hq=false;S.end=Date.now()+SECS*1000;lastSec=99;render()}
function finish(ok,close,pass){const left=Math.max(0,S.end-Date.now());let p=ok?BASE(S.gs.length):0;if(ok&&S.hq)p=Math.ceil(p/2);S.res[S.ci][S.qi]={ok,close,p};S.last={ok,close,pass,left,p,hint:S.hq};S.ph='ans';S.end=0;buzz(ok?[30,40,30]:120);
 if(ok){S.gs[S.gs.length-1].w.split('').forEach((_,i)=>SFX.tile(i));setTimeout(SFX.right,250)}else SFX.out();render()}
function guess(){if(S.ph!=='q'||!S.typed)return;const A=C[S.ci].q[S.qi][1],w=norm(S.typed);if(!w)return;
 const {ok:hit,close}=isCorrect(w,A),exact=hit&&!close;
 const mk=mark(w,A);S.gs.push({w,m:mk.m,hint:mk.hint});S.typed='';
 if(exact||close){finish(true,close,false);return}
 SFX.miss();buzz(60);render();const gr=g.querySelector('.guesses .gr:last-child');if(gr){gr.classList.add('shake')}}
function next(){tok++;if(S.qi<5){S.qi++;startQ()}else{S.ph='sum';SFX.fan();render()}}
function key(k){if(S.ph!=='q')return;
 if(k==='enter'){if(S.typed)guess();else{const i=document.getElementById('inp');i.classList.remove('shake');void i.offsetWidth;i.classList.add('shake')}return}
 if(k==='back')S.typed=S.typed.slice(0,-1);else if(k==='space'){if(!S.typed||S.typed.endsWith(' '))return;S.typed+=' '}else if(/^[a-z0-9]$/.test(k)&&S.typed.length<24)S.typed+=k;else return;
 SFX.key();document.getElementById('inp').innerHTML=inputRow()}

setInterval(()=>{cd();if(S.ph!=='q'||!S.end)return;const left=Math.max(0,S.end-Date.now()),bar=document.getElementById('bar'),s=document.getElementById('secs'),sec=Math.ceil(left/1000);
 if(bar){bar.firstChild.style.width=(left/SECS/10)+'%';bar.classList.toggle('hot',left<5000)}if(s)s.textContent=sec;
 if(sec<=5&&sec>0&&sec!==lastSec)SFX.tick();lastSec=sec;if(left<=0)finish(false,false,false)},100);

g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;au();
 if(b.dataset.c&&S.ph==='bet'){S.bets[S.ci]=+b.dataset.c;S.qi=0;SFX.chip();startQ();return}
 if(b.dataset.k){key(b.dataset.k);return}
 if(b.id==='pass'){finish(false,false,true);return}
 if(b.id==='hint'&&S.hint===null&&S.ph==='q'){S.hint=[S.ci,S.qi];S.hq=true;SFX.chip();const t=S.typed;render();S.typed=t;document.getElementById('inp').innerHTML=inputRow();return}
 if(b.id==='next'){next();return}
 if(b.id==='cont'){if(S.ci<5){S.ci++;S.ph='bet';render()}else{S.ph='done';render()}window.scrollTo({top:0,behavior:'smooth'});return}
 if(b.id==='copy'){try{navigator.clipboard.writeText(g.dataset.share).then(()=>b.textContent='Copied',()=>b.textContent='Copy blocked here')}catch(_){b.textContent='Copy blocked here'}return}
 if(b.id==='again'){tok++;S=fresh();render()}});
document.getElementById('cb').addEventListener('click',e=>{const on=document.documentElement.classList.toggle('cb');e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.textContent=on?'Colorblind on':'Colorblind'});
document.getElementById('inv').addEventListener('click',e=>{const b=e.currentTarget;try{navigator.clipboard.writeText('Join my Ante league with code ANTE-7KQ2').then(()=>b.textContent='Copied',()=>b.textContent='Copy blocked here')}catch(_){b.textContent='Copy blocked here'}});
document.getElementById('snd').addEventListener('click',e=>{const m=toggleMuted();e.currentTarget.textContent=m?'Sound off':'Sound on';e.currentTarget.setAttribute('aria-pressed',String(!m));if(!m){au();SFX.key()}});
document.addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();
 if(S.ph==='q'){au();if(k===' '){e.preventDefault();key('space')}else if(k==='enter'){e.preventDefault();key('enter')}else if(k==='backspace'){e.preventDefault();key('back')}else if(/^[a-z0-9]$/.test(k))key(k)}
 else if(S.ph==='ans'&&(k==='enter'||k===' ')){e.preventDefault();next()}
 else if(S.ph==='sum'&&k==='enter'){e.preventDefault();g.querySelector('#cont')?.click()}});


render();
