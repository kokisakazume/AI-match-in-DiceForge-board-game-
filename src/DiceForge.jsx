import { useState, useCallback, useEffect, useRef } from "react";
/* DICE FORGE v7 - Portal system + oust + both-dice context in mirror UI */
const ROUNDS=9;
const mkD1=()=>[{id:"g1",ef:{gold:1},lb:"1G",co:"#f5c542"},{id:"g1",ef:{gold:1},lb:"1G",co:"#f5c542"},{id:"g1",ef:{gold:1},lb:"1G",co:"#f5c542"},{id:"g1",ef:{gold:1},lb:"1G",co:"#f5c542"},{id:"g1",ef:{gold:1},lb:"1G",co:"#f5c542"},{id:"s1",ef:{sun:1},lb:"1☀",co:"#ff6b35"}];
const mkD2=()=>[{id:"g1",ef:{gold:1},lb:"1G",co:"#f5c542"},{id:"g1",ef:{gold:1},lb:"1G",co:"#f5c542"},{id:"g1",ef:{gold:1},lb:"1G",co:"#f5c542"},{id:"g1",ef:{gold:1},lb:"1G",co:"#f5c542"},{id:"m1",ef:{moon:1},lb:"1🌙",co:"#5b7fc7"},{id:"vp2",ef:{vp:2},lb:"2VP",co:"#4caf50"}];
const SANC_FIXED=[
  {pid:"p2a",cost:2,face:{id:"g3",ef:{gold:3},lb:"3G",co:"#f5c542"},qty:2},
  {pid:"p2b",cost:2,face:{id:"m1",ef:{moon:1},lb:"1🌙",co:"#5b7fc7"},qty:2},
  {pid:"p3a",cost:3,face:{id:"g4",ef:{gold:4},lb:"4G",co:"#f5c542"},qty:2},
  {pid:"p3b",cost:3,face:{id:"s1",ef:{sun:1},lb:"1☀",co:"#ff6b35"},qty:2},
  {pid:"p5a",cost:5,face:{id:"g3vp2",ef:{pick2:true},lb:"3G/2VP",co:"#8bc34a"},qty:2},
  {pid:"p6a",cost:6,face:{id:"m2",ef:{moon:2},lb:"2🌙",co:"#5b7fc7"},qty:2},
  {pid:"p8a",cost:8,face:{id:"s2",ef:{sun:2},lb:"2☀",co:"#ff6b35"},qty:2},
  {pid:"p8b",cost:8,face:{id:"vp3",ef:{vp:3},lb:"3VP",co:"#4caf50"},qty:2},
];
const P4=[{id:"vp1s1",ef:{vp:1,sun:1},lb:"1VP+1☀",co:"#ff9800"},{id:"gsm1",ef:{pick3:true},lb:"1G/1☀/1🌙",co:"#ab47bc"},{id:"g2m1",ef:{gold:2,moon:1},lb:"2G+1🌙",co:"#7986cb"}];
const P12=[{id:"vp4",ef:{vp:4},lb:"4VP",co:"#4caf50"},{id:"smgvp",ef:{sun:1,moon:1,gold:1,vp:1},lb:"1☀1🌙1G1VP",co:"#e91e63"},{id:"m2vp2",ef:{moon:2,vp:2},lb:"2🌙+2VP",co:"#7c4dff"},{id:"pick2smg",ef:{pick2smg:true},lb:"2☀/2🌙/2G",co:"#9c27b0"}];
const MF={id:"mirror",ef:{mirror:true},lb:"🪞鏡",co:"#00bcd4"};
const TF={id:"tripler",ef:{tripler:true},lb:"×3",co:"#ff1744"};

// Portals: 7 locations
const PORTALS=["sun1","moon1","sun2","moon2","sun3","moon3","center"];
const PORTAL_NAMES={sun1:"☀1",moon1:"🌙1",sun2:"☀2-3",moon2:"🌙2-3",sun3:"☀4-5",moon3:"🌙4-5",center:"中央"};

// Cards with portal assignment
const CARDS=[
  {cid:"elder",nm:"長老",cost:{sun:1},vp:0,tp:"reinforce",portal:"sun1",desc:"毎ターン:3G→4VP"},
  {cid:"wild_spirits",nm:"野精霊",cost:{sun:1},vp:2,tp:"instant",portal:"sun1",desc:"+3G+3🌙",ie:{gold:3,moon:3}},
  {cid:"guardian_owl",nm:"フクロウ",cost:{sun:2},vp:4,tp:"reinforce",portal:"sun2",desc:"毎ターン:+1G/☀/🌙"},
  {cid:"minotaur",nm:"ミノタウルス",cost:{sun:3},vp:8,tp:"instant",subtp:"attackRoll",portal:"sun2",desc:"相手両ダイス振り資源失う"},
  {cid:"gorgon",nm:"ゴルゴン",cost:{sun:4},vp:14,tp:"instant",portal:"sun3",desc:"14VP"},
  {cid:"mirror",nm:"深淵の鏡",cost:{sun:5},vp:10,tp:"mirror",portal:"sun3",desc:"10VP+鏡面鍛造"},
  {cid:"hammer",nm:"鍛冶ハンマー",cost:{moon:1},vp:0,tp:"hammer",portal:"moon1",desc:"G取得時ハンマー注入可"},
  {cid:"chest",nm:"鍛冶の宝箱",cost:{moon:1},vp:2,tp:"chest",portal:"moon1",desc:"上限拡張(累積)"},
  {cid:"hind",nm:"銀の牝鹿",cost:{moon:2},vp:2,tp:"reinforce",portal:"moon2",desc:"毎ターン:追加1ダイスロール"},
  {cid:"satyr",nm:"サテュロス",cost:{moon:3},vp:6,tp:"instant",subtp:"stealRoll",portal:"moon2",desc:"相手両ダイス振り自分が獲得"},
  {cid:"ferryman",nm:"渡し守",cost:{moon:4},vp:12,tp:"instant",portal:"moon3",desc:"12VP"},
  {cid:"helmet",nm:"透明の兜",cost:{moon:5},vp:3,tp:"helmet",portal:"moon3",desc:"×3面鍛造"},
  {cid:"sphinx",nm:"スフィンクス",cost:{sun:6},vp:10,tp:"sphinx",portal:"center",desc:"ダイス1個→4回"},
  {cid:"cancer",nm:"蟹座",cost:{moon:6},vp:8,tp:"instant",subtp:"doubleRoll",portal:"center",desc:"両ダイス×2回"},
  {cid:"hydra",nm:"ヒュドラ",cost:{sun:5,moon:5},vp:26,tp:"instant",portal:"center",desc:"26VP"},
];

const cl=(v,lo,hi)=>Math.min(Math.max(v,lo),hi);
const ri=n=>Math.floor(Math.random()*n);
const dp=o=>JSON.parse(JSON.stringify(o));
const rollD=f=>f[ri(6)];
const shuf=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=ri(i+1);[b[i],b[j]]=[b[j],b[i]];}return b;};

function mkP(id,nm,g){return{id,nm,die1:mkD1(),die2:mkD2(),gold:g,sun:0,moon:0,vp:0,gMax:12,sMax:6,mMax:6,cards:[],rem:[],hFill:0,hLap:0,chestN:0,portal:"start"};}
function addR(p,t,a){p={...p};if(t==="gold")p.gold=cl(p.gold+a,0,p.gMax);else if(t==="sun")p.sun=cl(p.sun+a,0,p.sMax);else if(t==="moon")p.moon=cl(p.moon+a,0,p.mMax);else if(t==="vp")p.vp=Math.max(0,p.vp+a);return p;}
function fv(f){const e=f.ef;return(e.gold||0)+(e.sun||0)*2+(e.moon||0)*2+(e.vp||0)*3+(e.pick2?5:0)+(e.pick3?3:0)+(e.pick2smg?4:0);}
function hasHammer(p){const cnt=p.cards.filter(c=>c.cid==="hammer").length;return cnt>0&&p.hLap<cnt*2;}
function canPay(p,c){return(!c.sun||p.sun>=c.sun)&&(!c.moon||p.moon>=c.moon);}
function pay(p,c){p={...p};if(c.sun)p.sun-=c.sun;if(c.moon)p.moon-=c.moon;return p;}
function costS(c){const r=[];if(c.sun)r.push(c.sun+"☀");if(c.moon)r.push(c.moon+"🌙");return r.join("+");}

function applyFace(p,face,auto,mult){
  const e=face.ef,m=mult||1;
  if(e.mirror||e.tripler)return{p,goldPending:0};
  let goldPending=0;
  if(e.pick2){if(!auto)return{p,goldPending:0,needChoice:"pick2",mult:m};if(p.gold<6)goldPending+=3*m;else p=addR(p,"vp",2*m);return{p,goldPending};}
  if(e.pick3){if(!auto)return{p,goldPending:0,needChoice:"pick3",mult:m};if(p.sun<=p.moon&&p.sun<=p.gold)p=addR(p,"sun",m);else if(p.moon<=p.gold)p=addR(p,"moon",m);else goldPending+=m;return{p,goldPending};}
  if(e.pick2smg){if(!auto)return{p,goldPending:0,needChoice:"pick2smg",mult:m};if(p.sun<=p.moon&&p.sun<=p.gold)p=addR(p,"sun",2*m);else if(p.moon<=p.gold)p=addR(p,"moon",2*m);else goldPending+=2*m;return{p,goldPending};}
  if(e.gold)goldPending+=e.gold*m;
  if(e.sun)p=addR(p,"sun",e.sun*m);if(e.moon)p=addR(p,"moon",e.moon*m);if(e.vp)p=addR(p,"vp",e.vp*m);
  return{p,goldPending};
}
// 新規ゴールドをハンマーへ注入（残りは p.gold へ）
function finalizeGold(p,gp,hAmt){
  const th=Math.min(hAmt||0,gp,15-p.hFill);const tp=gp-th;
  let lapCompleted=false;
  if(th>0){p={...p};p.hFill+=th;if(p.hFill>=15){const vp=p.hLap%2===0?10:15;p.vp+=vp;p.hLap++;p.hFill=0;lapCompleted=true;}}
  if(tp>0)p=addR(p,"gold",tp);
  return {p, leftover:lapCompleted&&tp>0&&p.hLap<2?tp:0, lapCompleted};
}
// 既存の p.gold をハンマーへ注入（2周目継続用）
function injectHammer(p,hAmt){
  const th=Math.min(hAmt||0,p.gold,15-p.hFill);
  if(th<=0)return{p,lapCompleted:false};
  p={...p,gold:p.gold-th,hFill:p.hFill+th};
  let lapCompleted=false;
  if(p.hFill>=15){const vp=p.hLap%2===0?10:15;p={...p,vp:p.vp+vp,hLap:p.hLap+1,hFill:0};lapCompleted=true;}
  return{p,lapCompleted};
}
function finalizeGoldSimple(p,gp,hAmt){return finalizeGold(p,gp,hAmt).p;}
function applyFaceAI(p,face,mult){
  const res=applyFace(p,face,true,mult);p=res.p;
  if(res.goldPending>0){if(hasHammer(p))p=finalizeGoldSimple(p,res.goldPending,res.goldPending);else p=addR(p,"gold",res.goldPending);}
  return p;
}
function buildSanc(){
  const s=SANC_FIXED.map(p=>({...p}));
  shuf(P4).slice(0,2).forEach((f,i)=>s.push({pid:"p4_"+i,cost:4,face:{...f},qty:1}));
  shuf(P12).slice(0,2).forEach((f,i)=>s.push({pid:"p12_"+i,cost:12,face:{...f},qty:1}));
  s.sort((a,b)=>a.cost-b.cost);return s;
}
function resolvePair(p,f1,f2,auto,opp){
  const mp=[];const lg=[];const t1=f1.ef.tripler,t2=f2.ef.tripler;
  if(t1&&t2){lg.push("×3+×3=なし");}
  else if(t1){if(f2.ef.mirror)mp.push({oppF1:opp.f1,oppF2:opp.f2,mult:3});else p=applyFaceAI(p,f2,3);lg.push("["+f2.lb+"]×3");}
  else if(t2){if(f1.ef.mirror)mp.push({oppF1:opp.f1,oppF2:opp.f2,mult:3});else p=applyFaceAI(p,f1,3);lg.push("["+f1.lb+"]×3");}
  else{if(f1.ef.mirror)mp.push({oppF1:opp.f1,oppF2:opp.f2,mult:1});else p=applyFaceAI(p,f1);if(f2.ef.mirror)mp.push({oppF1:opp.f1,oppF2:opp.f2,mult:1});else p=applyFaceAI(p,f2);}
  return{p,mp,lg};
}
// ═══ AI: GA v2-optimized with strategic rules ═══
let W={goldVal:0.358,goldHammerVal:0.402,sunVal:1.252,moonVal:0.962,vpFaceVal:0.736,pick2Val:1.685,pick3Val:1.464,pick2smgVal:2.202,mirrorVal:2.860,triplerMult:1.121,oustBonus:2.5,oustFullPenalty:1.2,hammerProgress:0.377,chestVal:1.219,passivePenalty:0.772,lightDieSunBonus:0.5,lightDie12GBonus:0.5,darkDieTriplerBonus:0.732,oppPredictWeight:1.609,reinforceDefaultVal:0.8,f_reinforceEarly:2.5,f_hammerEarly:4.0,f_chestCap:3.0,f_chestEarly:3.8,f_oppDieRoll:1.5,f_vpLatePerVP:0.40};
// localStorage から学習済み重みをロード
(()=>{try{const s=localStorage.getItem('df_weights');if(s)Object.assign(W,JSON.parse(s));}catch(e){}})();

// カードID非依存の強化カード毎ターン期待値マップ（拡張カード追加時はここに追記するだけでOK）
const REINFORCE_EV={
  elder:(p)=>{const gv=hasHammer(p)?W.goldHammerVal:W.goldVal;return p.gold>=3?Math.max(0,4*W.vpFaceVal-3*gv):W.vpFaceVal*0.3;},
  guardian_owl:(p)=>(W.goldVal+W.sunVal+W.moonVal)/3,
  hind:(p)=>dieQuality(p,1)/6,
};
function reinforceEV(c,p){return(REINFORCE_EV[c.cid]||(()=>W.reinforceDefaultVal))(p);}

function faceEV(f,rr,hh){
  const e=f.ef;if(e.mirror)return W.mirrorVal*rr;if(e.tripler)return 0;
  let v=0;if(e.vp)v+=e.vp*W.vpFaceVal;if(e.gold)v+=e.gold*(hh?W.goldHammerVal:W.goldVal);
  if(e.sun)v+=e.sun*W.sunVal;if(e.moon)v+=e.moon*W.moonVal;
  if(e.pick2)v+=W.pick2Val;if(e.pick3)v+=W.pick3Val;if(e.pick2smg)v+=W.pick2smgVal;
  return v*rr;
}
// simForge用：dieQuality と同じボーナスを含むスロット評価（die番号が必要）
function faceValForSlot(f, dieNum, hh){
  let v=faceEV(f,1,hh);
  if(dieNum===1){if(f.ef.sun)v+=f.ef.sun*W.lightDieSunBonus;if(f.ef.vp>=4||f.ef.pick2smg||(f.ef.sun&&f.ef.moon&&f.ef.gold))v+=W.lightDie12GBonus;}
  if(dieNum===2){if(f.ef.tripler)v+=W.darkDieTriplerBonus;}
  return v;
}
// 攻撃/盗み系カードの実際のEV（金/☀/🌙のみ、VPや選択肢は奪えない）
function resourceRollEV(p){
  const gv=hasHammer(p)?W.goldHammerVal:W.goldVal;
  const sum=die=>die.reduce((s,f)=>s+(f.ef.gold||0)*gv+(f.ef.sun||0)*W.sunVal+(f.ef.moon||0)*W.moonVal,0);
  return sum(p.die1)+sum(p.die2);
}
function dieQuality(p,rr){
  const hh=hasHammer(p);let t=0;
  // Die1 (light): bonus for ☀ faces and 12G-pool faces
  for(const f of p.die1){let v=faceEV(f,rr,hh);if(f.ef.sun)v+=f.ef.sun*W.lightDieSunBonus*rr;if(f.ef.vp>=4||f.ef.pick2smg||(f.ef.sun&&f.ef.moon&&f.ef.gold))v+=W.lightDie12GBonus*rr;t+=v;}
  // Die2 (dark): bonus for ×3
  for(const f of p.die2){let v=faceEV(f,rr,hh);if(f.ef.tripler)v+=W.darkDieTriplerBonus*rr;t+=v;}
  if(p.die1.some(f=>f.ef.tripler)){const a=p.die2.reduce((s,f)=>s+faceEV(f,1,hh),0)/6;t+=a*W.triplerMult*rr/6;}
  if(p.die2.some(f=>f.ef.tripler)){const a=p.die1.reduce((s,f)=>s+faceEV(f,1,hh),0)/6;t+=a*W.triplerMult*rr/6;}
  return t;
}
function evalPosition(p,rr){
  let s=p.vp;s+=dieQuality(p,rr);
  if(hasHammer(p)){s+=p.gold*W.goldHammerVal;s+=p.hFill*W.hammerProgress;}else s+=p.gold*W.goldVal;
  s+=p.sun*W.sunVal;s+=p.moon*W.moonVal;
  for(const c of p.cards){if(c.tp==="reinforce")s+=reinforceEV(c,p)*rr;}
  if(hasHammer(p))s+=(p.hLap%2===0?10:15)*(p.hFill/15)*W.hammerProgress;
  s+=p.chestN*W.chestVal;return s;
}

// Generate all candidate forge moves (buy 1-3 faces, different pools)
function genForgeMoves(ai, sanc, fast=false) {
  const affordable = sanc.filter(p => p.qty > 0 && ai.gold >= p.cost);
  const moves = [];
  // Single face purchases
  for (const pool of affordable) {
    moves.push([pool]);
    if (fast) continue; // fastモードは1枚のみ
    // Double purchases (different pools, if affordable after first)
    const goldAfter = ai.gold - pool.cost;
    for (const p2 of affordable) {
      if (p2.pid === pool.pid) continue;
      if (goldAfter >= p2.cost) {
        moves.push([pool, p2]);
        // Triple
        const goldAfter2 = goldAfter - p2.cost;
        for (const p3 of affordable) {
          if (p3.pid === pool.pid || p3.pid === p2.pid) continue;
          if (goldAfter2 >= p3.cost) moves.push([pool, p2, p3]);
        }
      }
    }
  }
  return moves;
}

// Smart forge placement: replace weakest faces, never replace faces stronger than new face
// greedy=true: 各プールに対して最弱スロットを即採用（探索なし、高速）
function simForge(aiOrig, pools, remainRolls, greedy=false) {
  const rr = remainRolls ?? 10;
  const hh = hasHammer(aiOrig);
  // Get all slots sorted by value ascending (weakest first)
  function rankedSlots(die, dN) {
    return die.map((f, i) => ({ d: dN, i, v: faceEV(f, 1, hh), lb: f.lb }))
      .sort((a, b) => a.v - b.v);
  }
  const allSlots = [...rankedSlots(aiOrig.die1, 1), ...rankedSlots(aiOrig.die2, 2)];

  // ── 貪欲モード（fast用）: 各プールに対して最弱の有効スロットをO(n)で即採用 ──
  if (greedy) {
    let ai = { ...aiOrig, die1: [...aiOrig.die1], die2: [...aiOrig.die2] };
    const used = [];
    for (const pool of pools) {
      const newFaceVal = faceEV(pool.face, 1, hh);
      const sl = allSlots.find(s => !used.includes(s.d+"-"+s.i) && s.v < newFaceVal);
      if (!sl) return null;
      (sl.d === 1 ? ai.die1 : ai.die2)[sl.i] = { ...pool.face };
      ai.gold -= pool.cost;
      used.push(sl.d+"-"+sl.i);
    }
    return ai;
  }

  // ── 通常モード: 全スロット組み合わせを探索して最良を選ぶ ──
  let bestScore = -Infinity, bestAI = null;
  function tryP(ai, pidx, usedSlots) {
    if (pidx >= pools.length) {
      const sc = evalPosition(ai, rr);
      if (sc > bestScore) { bestScore = sc; bestAI = { ...ai, die1: [...ai.die1], die2: [...ai.die2] }; }
      return;
    }
    const pool = pools[pidx];
    const newFaceVal = faceEV(pool.face, 1, hh);
    // Try each slot weaker than new face, prefer weakest first
    const candidates = allSlots
      .filter(sl => !usedSlots.includes(sl.d+"-"+sl.i) && sl.v < newFaceVal);
    if (candidates.length === 0) return; // can't place this pool usefully
    for (const sl of candidates) {
      const sim = { ...ai, die1: [...ai.die1], die2: [...ai.die2], gold: ai.gold - pool.cost };
      (sl.d === 1 ? sim.die1 : sim.die2)[sl.i] = { ...pool.face };
      tryP(sim, pidx + 1, [...usedSlots, sl.d+"-"+sl.i]);
    }
  }
  tryP({ ...aiOrig, die1: [...aiOrig.die1], die2: [...aiOrig.die2] }, 0, []);
  return bestAI;
}

// ═══ オーソドックス手順スコア（ユーザー定義のベース戦略） ═══

// 聖域のベストプール価値より低い面の数（残鍛造ステップ推定）
function countUpgradeableFaces(ai, sanc) {
  const bestVal = sanc.filter(sp => sp.qty > 0).reduce((b, sp) => Math.max(b, fv(sp.face)), 0);
  return [...ai.die1, ...ai.die2].filter(f => fv(f) < bestVal).length;
}

// ハンマー購入タイミングがOKか
// 条件:「鏡か兜あと1枚で完成できる」1ターン前まで = 残鍛造ステップ≦2
function hammerTimingOK(ai, sanc, cards, rnd) {
  const upgrades = countUpgradeableFaces(ai, sanc);
  const hasMH = cards.some(c => (c.cid === "mirror" || c.cid === "helmet") && c.qty > 0);
  if (upgrades <= 1) return true;              // 次の1ステップで完成 → ハンマー買い時
  if (upgrades === 2 && hasMH) return true;   // 鍛造1 + 鏡/兜1 で完成 → OK
  if (rnd >= 10 && upgrades <= 2) return true; // R10以降は少し緩く
  return false; // まだ早すぎ
}

// ベース戦略スコア（evalPositionに加算される）
function baseStrategyScore(t, pools, cd, rnd, ai, sanc, cards) {
  let s = 0;

  // ━━ 鍛造 ━━
  if (t === "f" && pools && pools.length > 0) {
    const totalCost   = pools.reduce((x, p) => x + p.cost, 0);
    const hasSun      = pools.some(p => (p.face.ef.sun  || 0) >= 1);
    const hasGold3    = pools.some(p => (p.face.ef.gold || 0) >= 3);
    const hasGold4    = pools.some(p => (p.face.ef.gold || 0) >= 4);
    const hasVpSun    = pools.some(p => (p.face.ef.sun  || 0) >= 1 && (p.face.ef.vp || 0) >= 1);
    const has12gFace  = pools.some(p => p.face.ef.sun && p.face.ef.moon && p.face.ef.gold && p.face.ef.vp);

    // R1-2: 序盤パターン（金7→1VP+1☀/4G、金6→1☀/4G、金5→1☀/3G）
    if (rnd <= 2) {
      if      (hasVpSun && hasGold4) s += 10; // 最優先: 1VP+1☀ + 4G
      else if (hasSun   && hasGold4) s += 8;  // 次点: 1☀ + 4G
      else if (hasSun   && hasGold3) s += 6;  // 3番: 1☀ + 3G
      else if (hasVpSun)             s += 5;
      else if (hasSun   || hasGold4) s += 3;
    }

    // R3-4: 安面（コスト≦4）を積極購入
    if (rnd >= 3 && rnd <= 4) {
      if (pools.every(p => p.cost <= 4)) s += 3;
      if (pools.some(p => p.cost <= 4 && ((p.face.ef.sun || 0) + (p.face.ef.moon || 0)) >= 1)) s += 2;
    }

    // 目標12G面（1☀1🌙1G1VP）: 最優先購入
    if (has12gFace) s += 12;

    // アップグレード可能な面が多い間は鍛造を強く後押し（1G面が多い = 急いで鍛造すべき）
    const upgradesLeft = countUpgradeableFaces(ai, sanc);
    if      (upgradesLeft >= 8) s += 22; // ほぼ初期ダイス状態 → 最優先で鍛造
    else if (upgradesLeft >= 6) s += 18;
    else if (upgradesLeft >= 4) s += 12;
    else if (upgradesLeft >= 2) s += 6;

    // ハンマー購入後かつダイス未完成: 先にダイスを完成させる
    // 金をピッタリ使い切る鍛造に大ボーナス（残金0にする）
    if (hasHammer(ai) && upgradesLeft > 0) {
      s += 4; // 鍛造促進
      if (totalCost === ai.gold)           s += 7; // ピッタリ残金0 ← 最効率
      else if (Math.abs(totalCost - ai.gold) <= 1) s += 2;
    }

    // 終盤は鍛造をやめる
    if      (rnd >= 15) s -= 14;
    else if (rnd >= 13) s -= 7;
    else if (rnd >= 11) s -= 2;
  }

  // ━━ カード購入 ━━
  if (t === "c" && cd) {
    // 牝鹿: R3-6、月2枚以上で強く推奨
    if (cd.cid === "hind") {
      if (rnd >= 3 && rnd <= 6 && ai.moon >= 2) s += 9;
      else if (rnd >= 3 && rnd <= 5 && ai.moon >= 1) s += 4;
    }
    // フクロウ: R3以降、太陽2枚以上
    if (cd.cid === "guardian_owl") {
      if (rnd >= 3 && ai.sun >= 2) s += 8;
      else if (rnd >= 3 && ai.sun >= 1) s += 3;
    }
    // 宝箱: R3-6の初回購入を強く推奨（G上限拡張でハンマー効率UP）
    if (cd.cid === "chest") {
      if      (rnd >= 3 && rnd <= 6 && ai.chestN === 0) s += 9;
      else if (rnd >= 3 && rnd <= 6)                    s += 3;
      else if (rnd < 3)                                 s -= 4;
    }
    // ハンマー: タイミング判定で±大きく + 序盤ハード制限
    if (cd.cid === "hammer") {
      if (rnd <= 2) s -= 18;       // R1-2: 絶対に買わない（ダイス未完成）
      else if (rnd <= 4) s -= 10;  // R3-4: まだ早い（鍛造優先）
      else if (hammerTimingOK(ai, sanc, cards, rnd)) s += 9;
      else s -= 8; // 早すぎor遅すぎにはペナルティ
    }
    // 長老(賢者): ダイス未完成中は鍛造金を圧迫するので抑制
    // 長老EV ≈ 1.87×rr（rr=26で約48）なので鍛造に勝つには大きめのペナルティが必要
    if (cd.cid === "elder") {
      const upgradesLeft = countUpgradeableFaces(ai, sanc);
      if      (upgradesLeft >= 8) s -= 38;  // ほぼ初期状態: 絶対禁止
      else if (upgradesLeft >= 6) s -= 30;  // まだ1G面だらけ
      else if (upgradesLeft >= 4) s -= 24;  // 半分以上未完成
      else if (upgradesLeft >= 2) s -= 18;  // 少し残っている
      else                        s += 5;   // 鍛造完成後は積極推奨
      if (rnd <= 3) s -= 10;                // R1-3 追加禁止
    }
    // 強化カード重複購入ペナルティ（同じreinforceカードを2枚目以降買うのを抑制）
    if (cd.tp === "reinforce") {
      const dupeCount = ai.cards.filter(c => c.cid === cd.cid).length;
      if (dupeCount >= 1) s -= 7; // 2枚目は大きく減点
    }
  }

  return s;
}

// Main AI decision
// fast=true: skip expensive mcCardEV (used in self-play training)
function aiAct(ai, human, sanc, cards, rnd, bp, fast=false) {
  const remainRolls = (ROUNDS - rnd + 1) * 2; // 2 blessings per round (2-player)
  const baseScore = evalPosition(ai, remainRolls);
  let bestMove = { t: "x" };
  let bestScore = baseScore - W.passivePenalty;

  // === Evaluate FORGE moves ===
  const forgeMoves = genForgeMoves(ai, sanc.filter(p => !bp.includes(p.pid)), fast);
  for (const pools of forgeMoves) {
    const simAI = simForge(ai, pools, remainRolls, fast);
    if (!simAI) continue;
    const score = evalPosition(simAI, remainRolls) + baseStrategyScore("f", pools, null, rnd, ai, sanc, cards);
    if (score > bestScore) { bestScore = score; bestMove = { t: "f", pools }; }
  }

  // === Evaluate CARD moves ===
  const availCards = cards.filter(c => c.qty > 0 && canPay(ai, c.cost));
  for (const cd of availCards) {
    let simAI = { ...ai, cards: [...ai.cards] };
    simAI = pay(simAI, cd.cost);
    simAI.vp += cd.vp;
    simAI.cards.push({ cid: cd.cid, nm: cd.nm, tp: cd.tp, vp: cd.vp });

    // Simulate card-specific effects
    if (cd.ie) {
      if (cd.ie.gold) simAI.gold = cl(simAI.gold + cd.ie.gold, 0, simAI.gMax);
      if (cd.ie.moon) simAI.moon = cl(simAI.moon + cd.ie.moon, 0, simAI.mMax);
      if (cd.ie.sun) simAI.sun = cl(simAI.sun + cd.ie.sun, 0, simAI.sMax);
    }
    if (cd.tp === "chest") { simAI.chestN = (simAI.chestN || 0) + 1; simAI.gMax = 12 + simAI.chestN * 4; simAI.sMax = 6 + simAI.chestN * 3; simAI.mMax = 6 + simAI.chestN * 3; }

    // mirror/helmet: ダイス面配置をシミュレートして正確に評価
    let evalAI = simAI;
    if (cd.tp === "mirror" || cd.tp === "helmet") {
      const t = aiFT(simAI);
      if (t) {
        evalAI = { ...simAI, die1: [...simAI.die1], die2: [...simAI.die2] };
        (t.d === 1 ? evalAI.die1 : evalAI.die2)[t.i] = cd.tp === "mirror" ? {...MF} : {...TF};
      }
    }

    let score = evalPosition(evalAI, remainRolls);

    // モンテカルロ: 実際のダイスに基づくカード発動EV（fastモード時はスキップ）
    if (!fast && (cd.tp === "sphinx" || cd.subtp === "doubleRoll" || cd.subtp === "stealRoll")) score += mcCardEV(simAI, cd, human);

    // ── Feature-based timing（カードID非依存） ──
    const gameProgress = rnd / ROUNDS;
    const earlyBonus = Math.max(0, 1 - gameProgress * 2.5);  // R1-4で高い
    const lateBonus  = Math.max(0, gameProgress * 2 - 1);    // R7-9で高い
    // 負けているほどVP優先度を上げる（最大+50%）
    const vpUrgency  = 1 + Math.max(0, (human.vp - ai.vp) * 0.025);

    if (cd.tp === "reinforce") score += earlyBonus * W.f_reinforceEarly;
    if (cd.tp === "hammer") {
      // ハンマーは「金が余ってきたとき」に買う（鍛造に使い切れなくなる中盤以降）
      // 金の充填率が高いほど・鍛造の余地が少ないほど価値が上がる
      const goldFull = ai.gold / ai.gMax;                          // 金が何割溜まっているか
      const forgePotential = sanc.filter(p=>p.qty>0&&ai.gold>=p.cost).length / Math.max(1, sanc.filter(p=>p.qty>0).length); // 買える鍛造の割合
      const hammerTiming = goldFull * (1 - forgePotential * 0.5); // 金が多く鍛造余地が少いほど高い
      score += hammerTiming * W.f_hammerEarly;
    }
    if (cd.tp === "chest") {
      const capPressure = (ai.gold/ai.gMax + ai.sun/ai.sMax + ai.moon/ai.mMax) / 3;
      score += capPressure * W.f_chestCap;
      if (rnd < 4) score -= W.f_chestEarly;
    }
    // 全VPカードに終盤ボーナス（vp>=8限定→全VP対象に拡張）、負け時urgency乗算
    if (cd.vp > 0) score += lateBonus * cd.vp * W.f_vpLatePerVP * vpUrgency;
    // 攻撃/盗み：実際に奪える資源（金/☀/🌙）のみ評価（VP・pick2等は奪えない）
    if (cd.subtp === "stealRoll" || cd.subtp === "attackRoll") score += resourceRollEV(human) * W.f_oppDieRoll;

    // Oust: ポータル奪取＋相手を押退け
    // 相手が満タン→恩恵が無駄になるのでさらにお得。空き有→恩恵で相手が得するので少し減点
    if (cd.portal && human.portal === cd.portal) {
      const humanFull = (human.gold >= human.gMax * 0.8 && human.sun >= human.sMax * 0.8 && human.moon >= human.mMax * 0.8);
      score += humanFull ? W.oustBonus + W.oustFullPenalty : W.oustBonus;
    }
    // Predict: deny opponent portals they can reach next turn
    if (cd.portal) {
      for (const oc of cards.filter(c => c.qty > 0)) {
        const sn = oc.cost.sun || 0, mn = oc.cost.moon || 0;
        if (human.sun + 2 >= sn && human.moon + 2 >= mn && oc.portal === cd.portal) score += W.oppPredictWeight;
      }
    }

    score += baseStrategyScore("c", null, cd, rnd, ai, sanc, cards);
    if (score > bestScore) { bestScore = score; bestMove = { t: "c", c: cd }; }
  }

  return bestMove;
}

// AI forge target: weakest face
function aiFT(ai) {
  const all = [...ai.die1.map((f, i) => ({ d: 1, i, f })), ...ai.die2.map((f, i) => ({ d: 2, i, f }))];
  return all.map(x => {
    const e = x.f.ef;
    return { ...x, v: (e.gold || 0) * 0.3 + (e.sun || 0) * 2 + (e.moon || 0) * 2 + (e.vp || 0) * 3 + (e.pick2 ? 4 : 0) + (e.pick3 ? 3 : 0) + (e.mirror ? 5 : 0) + (e.tripler ? 6 : 0) + (e.pick2smg ? 4 : 0) };
  }).sort((a, b) => a.v - b.v)[0];
}

// Monte Carlo expected value for card activation effects（card objectベース、cid非依存）
function mcCardEV(ai, cd, human, n=150) {
  const hh = hasHammer(ai);
  const base = ai.vp + (hh?ai.gold*W.goldHammerVal:ai.gold*W.goldVal) + ai.sun*W.sunVal + ai.moon*W.moonVal;
  const ev1 = ai.die1.reduce((s,f)=>s+faceEV(f,1,hh),0)/6;
  const ev2 = ai.die2.reduce((s,f)=>s+faceEV(f,1,hh),0)/6;
  let total = 0;
  for (let i = 0; i < n; i++) {
    let sim = {...ai};
    if (cd.tp === "sphinx") {
      const die = ev1>=ev2 ? ai.die1 : ai.die2;
      for (let j=0; j<4; j++) sim = applyFaceAI(sim, rollD(die));
    } else if (cd.subtp === "doubleRoll") {
      for (let j=0; j<2; j++) { sim=applyFaceAI(sim,rollD(ai.die1)); sim=applyFaceAI(sim,rollD(ai.die2)); }
    } else if (cd.subtp === "stealRoll") {
      sim = applyFaceAI(sim, rollD(human.die1));
      sim = applyFaceAI(sim, rollD(human.die2));
    }
    const val = sim.vp + (hasHammer(sim)?sim.gold*W.goldHammerVal:sim.gold*W.goldVal) + sim.sun*W.sunVal + sim.moon*W.moonVal;
    total += val - base;
  }
  return total / n;
}

// ═══ 自己対戦シミュレーション（UI不要、純粋関数） ═══
// wOpp: P1(actor=1)に使わせる重みのスナップショット。nullなら両者同じW
function simGame(wOpp=null) {
  const ps=[mkP(0,"P1",3),mkP(1,"P2",2)];
  const sanc=buildSanc();
  const cards=CARDS.map(c=>({...c,qty:2}));
  // P1ターン用Wスワップヘルパー（同期なので安全）
  const withW=(actor,fn)=>{
    if(!wOpp||actor!==1)return fn();
    const saved={...W};Object.assign(W,wOpp);
    try{return fn();}finally{Object.assign(W,saved);}
  };
  for(let rnd=1;rnd<=ROUNDS;rnd++){
    for(let turn=0;turn<2;turn++){
      // 2回の恩恵（両プレイヤー分）
      for(let r=0;r<2;r++){for(let pid=0;pid<2;pid++){ps[pid]=applyFaceAI(ps[pid],rollD(ps[pid].die1));ps[pid]=applyFaceAI(ps[pid],rollD(ps[pid].die2));}}
      const actor=turn;const oppP=ps[1-actor];const rr=(ROUNDS-rnd+1)*2;
      // 強化フェーズ
      for(const c of ps[actor].cards.filter(c=>c.tp==="reinforce")){
        if(c.cid==="elder"&&ps[actor].gold>=3){ps[actor]={...ps[actor],gold:ps[actor].gold-3,vp:ps[actor].vp+4};}
        if(c.cid==="guardian_owl"){const p=ps[actor];if(p.sun<=p.moon&&p.sun<=p.gold)ps[actor]=addR(p,"sun",1);else if(p.moon<=p.gold)ps[actor]=addR(p,"moon",1);else ps[actor]=addR(p,"gold",1);}
        if(c.cid==="hind"){ps[actor]=applyFaceAI(ps[actor],rollD(ri(2)===0?ps[actor].die1:ps[actor].die2));}
      }
      // ハンマー注入
      let lg=0;while(hasHammer(ps[actor])&&ps[actor].gold>0&&lg++<30){const inj=Math.min(ps[actor].gold,15-ps[actor].hFill);if(inj<=0)break;ps[actor]={...ps[actor],gold:ps[actor].gold-inj,hFill:ps[actor].hFill+inj};if(ps[actor].hFill>=15){const vp=ps[actor].hLap%2===0?10:15;ps[actor]={...ps[actor],vp:ps[actor].vp+vp,hLap:ps[actor].hLap+1,hFill:0};}else break;}
      // アクション（P1はwOppでW一時スワップ）
      const dec=withW(actor,()=>aiAct(ps[actor],oppP,sanc,cards,rnd,[],true));
      if(dec.t==="f"){
        const sim=withW(actor,()=>simForge(ps[actor],dec.pools||[],rr));
        if(sim){for(const pool of(dec.pools||[])){const sp=sanc.find(p=>p.pid===pool.pid);if(sp)sp.qty--;}ps[actor]={...ps[actor],die1:[...sim.die1],die2:[...sim.die2],gold:sim.gold};}
      }else if(dec.t==="c"){
        const cd=cards.find(c=>c.cid===dec.c.cid&&c.qty>0);
        if(cd&&canPay(ps[actor],cd.cost)){
          ps[actor]=pay(ps[actor],cd.cost);cd.qty--;
          ps[actor]={...ps[actor],vp:ps[actor].vp+cd.vp,portal:cd.portal};
          if(oppP.portal===cd.portal)ps[1-actor]={...ps[1-actor],portal:"start"};
          if(cd.ie){if(cd.ie.gold)ps[actor]={...ps[actor],gold:cl(ps[actor].gold+cd.ie.gold,0,ps[actor].gMax)};if(cd.ie.moon)ps[actor]={...ps[actor],moon:cl(ps[actor].moon+cd.ie.moon,0,ps[actor].mMax)};if(cd.ie.sun)ps[actor]={...ps[actor],sun:cl(ps[actor].sun+cd.ie.sun,0,ps[actor].sMax)};}
          if(cd.tp==="chest"){const n=(ps[actor].chestN||0)+1;ps[actor]={...ps[actor],chestN:n,gMax:12+n*4,sMax:6+n*3,mMax:6+n*3};}
          if(cd.tp==="sphinx"){const die=ri(2)===0?ps[actor].die1:ps[actor].die2;for(let i=0;i<4;i++)ps[actor]=applyFaceAI(ps[actor],rollD(die));}
          if(cd.subtp==="doubleRoll"){for(let i=0;i<2;i++){ps[actor]=applyFaceAI(ps[actor],rollD(ps[actor].die1));ps[actor]=applyFaceAI(ps[actor],rollD(ps[actor].die2));}}
          if(cd.subtp==="stealRoll"){ps[actor]=applyFaceAI(ps[actor],rollD(oppP.die1));ps[actor]=applyFaceAI(ps[actor],rollD(oppP.die2));}
          if(cd.subtp==="attackRoll"){const o=ps[1-actor];const f1=rollD(o.die1),f2=rollD(o.die2);[f1,f2].forEach(f=>{if(f.ef.gold)ps[1-actor]={...ps[1-actor],gold:Math.max(0,ps[1-actor].gold-(f.ef.gold||0))};if(f.ef.sun)ps[1-actor]={...ps[1-actor],sun:Math.max(0,ps[1-actor].sun-(f.ef.sun||0))};if(f.ef.moon)ps[1-actor]={...ps[1-actor],moon:Math.max(0,ps[1-actor].moon-(f.ef.moon||0))};})}
          if(cd.tp==="mirror"){const t=aiFT(ps[actor]);if(t){const d=t.d===1?[...ps[actor].die1]:[...ps[actor].die2];d[t.i]={...MF};ps[actor]=t.d===1?{...ps[actor],die1:d}:{...ps[actor],die2:d};}}
          if(cd.tp==="helmet"){const t=aiFT(ps[actor]);if(t){const d=t.d===1?[...ps[actor].die1]:[...ps[actor].die2];d[t.i]={...TF};ps[actor]=t.d===1?{...ps[actor],die1:d}:{...ps[actor],die2:d};}}
          ps[actor]={...ps[actor],cards:[...ps[actor].cards,{cid:cd.cid,nm:cd.nm,tp:cd.tp,subtp:cd.subtp,vp:cd.vp}]};
          // 追加ターン
          if(withW(actor,()=>aiWantExtra(ps[actor],ps[1-actor],sanc,cards,rnd,true))){
            ps[actor]={...ps[actor],sun:ps[actor].sun-2};
            const dec2=withW(actor,()=>aiAct(ps[actor],ps[1-actor],sanc,cards,rnd,[],true));
            if(dec2.t==="c"){const cd2=cards.find(c=>c.cid===dec2.c.cid&&c.qty>0);if(cd2&&canPay(ps[actor],cd2.cost)){ps[actor]=pay(ps[actor],cd2.cost);cd2.qty--;ps[actor]={...ps[actor],vp:ps[actor].vp+cd2.vp,cards:[...ps[actor].cards,{cid:cd2.cid,nm:cd2.nm,tp:cd2.tp,vp:cd2.vp}]};}}
          }
        }
      }
    }
  }
  return {p0:ps[0].vp, p1:ps[1].vp};
}

// VP差スコアを返す（正=P0有利、負=P1有利）。勝敗2値より情報量が高い
async function runBatchScore(n,wOpp=null){
  let total=0;
  for(let i=0;i<n;i++){
    if(i%4===0)await new Promise(r=>setTimeout(r,0));
    const{p0,p1}=simGame(wOpp);
    total+=(p0-p1); // VP差をそのまま足す
  }
  return n>0?total/n:0; // 平均VP差（正=P0優勢）
}

// 進化的重み最適化（VP差ベース、非対称評価）
// P1 = ステップ開始時のWスナップショット（固定対戦相手）
// P0 = 変化させる側 → 「過去の自分よりVP差が改善するか」を測定
const W_EVOLVE_KEYS=['goldVal','goldHammerVal','sunVal','moonVal','vpFaceVal','pick2Val','pick3Val','pick2smgVal','mirrorVal','reinforceDefaultVal','f_reinforceEarly','f_hammerEarly','f_chestCap','f_chestEarly','f_oppDieRoll','f_vpLatePerVP','oustBonus','oppPredictWeight','passivePenalty'];
async function evolveStep(gamesPerEval=40,delta=0.08,onProgress=null){
  const Wbase={...W};
  const baseScore=await runBatchScore(gamesPerEval,Wbase);
  for(let ki=0;ki<W_EVOLVE_KEYS.length;ki++){
    const key=W_EVOLVE_KEYS[ki];
    const orig=W[key];
    W[key]=orig*(1+delta);const sUp=await runBatchScore(gamesPerEval,Wbase);
    W[key]=orig*(1-delta);const sDn=await runBatchScore(gamesPerEval,Wbase);
    // 0.3VP以上の差があるときだけ採用（ノイズ対策）
    const threshold=0.3;
    if(sUp>baseScore+threshold&&sUp>=sDn)W[key]=orig*(1+delta);
    else if(sDn>baseScore+threshold)W[key]=orig*(1-delta);
    else W[key]=orig;
    if(onProgress)onProgress(ki+1,W_EVOLVE_KEYS.length,key,baseScore,sUp,sDn);
    await new Promise(r=>setTimeout(r,0));
  }
  try{localStorage.setItem('df_weights',JSON.stringify(W));}catch(e){}
  return await runBatchScore(gamesPerEval,Wbase);
}

// ═══ 対人戦学習ヘルパー ═══
function loadPvpHistory(){try{return JSON.parse(localStorage.getItem('df_pvp_history')||'[]');}catch(e){return[];}}
function savePvpHistory(h){try{localStorage.setItem('df_pvp_history',JSON.stringify(h.slice(-200)));}catch(e){}}

// AIターン時の状態特徴量を抽出（REINFORCE用）
function extractGameFeats(p){
  const hh=hasHammer(p);
  return {
    goldVal:    hh?0:p.gold/6,
    goldHammerVal: hh?p.gold/6:0,
    sunVal:     p.sun/3,
    moonVal:    p.moon/3,
    hammerProgress: hh?p.hFill/15:0,
    chestVal:   (p.chestN||0),
  };
}

// ゲーム結果に基づく重みの微小ナッジ（シンプルなPolicy Gradient近似）
// outcome: +1=AI勝, -1=人間勝, 0=引分
// vpGap: 勝敗のVP差（大きいほど学習率UP）
function nudgeWeightsFromGame(outcome, vpGap, featAvg){
  const lr=0.025*Math.min(vpGap/12,2.0);
  const keys=['goldVal','goldHammerVal','sunVal','moonVal','hammerProgress','chestVal'];
  for(const k of keys){
    if(featAvg[k]!==undefined&&W[k]!==undefined){
      W[k]=Math.max(0.01,Math.min(8,W[k]+lr*outcome*featAvg[k]));
    }
  }
  try{localStorage.setItem('df_weights',JSON.stringify(W));}catch(e){}
}

// AI extra turn decision
function aiWantExtra(ai, human, sanc, cards, rnd, fast=false) {
  if (ai.sun < 2) return false;
  const simAI = { ...ai, sun: ai.sun - 2 };
  const dec = aiAct(simAI, human, sanc, cards, rnd, [], fast);
  return dec.t !== "x"; // take extra if there's a worthwhile action
}

// ═══════════════════════
export default function DiceForge(){
  const [gs,setGs]=useState(null);
  const [phase,setPhase]=useState("title");
  const [sub,setSub]=useState("");
  const [log,setLog]=useState([]);
  const [turn,setTurn]=useState(0);
  const [extraUsed,setExtraUsed]=useState(false);
  const [bought,setBought]=useState([]);
  const [pending,setPending]=useState(null);
  const [reinQ,setReinQ]=useState([]);
  const [mirrorForge,setMirrorForge]=useState(false);
  const [blessQ,setBlessQ]=useState([]);
  const [blessLog,setBlessLog]=useState([]);
  const [interact,setInteract]=useState(null);
  const [lastOppRolls,setLastOppRolls]=useState(null);
  const [sphinxState,setSphinxState]=useState(null);
  const [cardRollState,setCardRollState]=useState(null);
  // Current blessing roll context for display (both dice results)
  const [blessCtx,setBlessCtx]=useState(null); // {myF1,myF2,oppF1,oppF2}
  // 対人戦学習
  const [pvpHistory,setPvpHistory]=useState(()=>loadPvpHistory());
  const [learnState,setLearnState]=useState(null); // null|'learning'|'done'
  const featAccumRef=useRef({count:0,sums:{}}); // REINFORCE特徴量蓄積
  const lastGameResultRef=useRef(null);

  const lr=useRef(null);
  const al=useCallback(m=>setLog(p=>[...p,m]),[]);
  useEffect(()=>{if(lr.current)lr.current.scrollTop=lr.current.scrollHeight;},[log]);
  const procBlessRef=useRef(null);const procSphinxRef=useRef(null);const cardRollRef=useRef(null);
  const afterBlessRef=useRef(null);const aiContRef=useRef(null);const advReinRef=useRef(null);
  const doPostCardRef=useRef(null);const doPostOustRef=useRef(null);

  const resetAll=()=>{setExtraUsed(false);setBought([]);setPending(null);setReinQ([]);setMirrorForge(false);setBlessQ([]);setBlessLog([]);setInteract(null);setLastOppRolls(null);setSphinxState(null);setCardRollState(null);setBlessCtx(null);};
  const start=useCallback(()=>{
    setGs({ps:[mkP(0,"あなた",3),mkP(1,"AI",2)],sanc:buildSanc(),cards:CARDS.map(c=>({...c,qty:2})),rnd:1});
    setPhase("playing");setSub("blessing");setTurn(0);setLog(["⚔️ダイスフォージ開始！R1","👤あなたのターン"]);resetAll();
  },[]);

  // ── Oust: divine blessing for ousted player (1 roll both dice) ──
  // Returns updated game state. For AI auto, for human uses interact queue.
  const doOustBlessing=useCallback((g,oustedPid,afterCb)=>{
    const f1=rollD(g.ps[oustedPid].die1),f2=rollD(g.ps[oustedPid].die2);
    al("🔄押退け→"+g.ps[oustedPid].nm+"に神の祝福:["+f1.lb+"]["+f2.lb+"]");
    if(oustedPid===1){
      // AI ousted: auto apply
      g.ps[1]=applyFaceAI(g.ps[1],f1);g.ps[1]=applyFaceAI(g.ps[1],f2);
      afterCb(g);
    }else{
      // Human ousted: need interaction for mirror/choice/hammer
      // Use bless queue with single entry
      const queue=[{pid:0,f1,f2,oppF1:rollD(g.ps[1].die1),oppF2:rollD(g.ps[1].die2),round:0}];
      // Store original lastOpp so mirror works
      setLastOppRolls({f1:queue[0].oppF1,f2:queue[0].oppF2});
      setBlessQ(queue);setBlessLog([]);
      aiContRef.current=afterCb;
      procBlessRef.current(g,queue,[]);
    }
  },[al]);

  // ── BLESSING ──
  const doBlessing=useCallback(()=>{
    if(!gs)return;const g=dp(gs);const queue=[];let lastOpp=null;
    for(let r=0;r<2;r++){
      const rolls=[];
      for(let pid=0;pid<2;pid++)rolls.push({pid,f1:rollD(g.ps[pid].die1),f2:rollD(g.ps[pid].die2)});
      for(const{pid,f1,f2}of rolls){
        const opp=rolls.find(x=>x.pid!==pid);
        queue.push({pid,f1,f2,oppF1:opp.f1,oppF2:opp.f2,round:r+1});
        if(pid===1)lastOpp={f1,f2};
      }
    }
    setLastOppRolls(lastOpp);setGs(g);setBlessQ(queue);setBlessLog([]);
    procBlessRef.current(g,queue,[]);
  },[gs]);

  useEffect(()=>{
    procBlessRef.current=(g,queue,logLines)=>{
      while(queue.length>0){
        const entry=queue[0];queue=queue.slice(1);
        const{pid,f1,f2,oppF1,oppF2,round}=entry;
        const isH=pid===0;let p=g.ps[pid];const t1=f1.ef.tripler,t2=f2.ef.tripler;let pPI=[];

        const procF=(f,mult)=>{
          if(f.ef.mirror){pPI.push({type:"mirror",oppF1,oppF2,mult,myF1:f1,myF2:f2});return;}
          if(isH){
            const res=applyFace(p,f,false,mult);
            if(res.needChoice){pPI.push({type:"choice",kind:res.needChoice,mult:res.mult,myF1:f1,myF2:f2});p=res.p;return;}
            p=res.p;
            if(res.goldPending>0){if(hasHammer(p))pPI.push({type:"hammer",goldAmt:res.goldPending,myF1:f1,myF2:f2});else p=addR(p,"gold",res.goldPending);}
          }else p=applyFaceAI(p,f,mult);
        };

        if(t1&&t2)logLines.push("  "+p.nm+(round?" #"+round:"")+": [×3][×3]なし");
        else if(t1){procF(f2,3);logLines.push("  "+p.nm+(round?" #"+round:"")+": ["+f1.lb+"]["+f2.lb+"](["+f2.lb+"]×3)");}
        else if(t2){procF(f1,3);logLines.push("  "+p.nm+(round?" #"+round:"")+": ["+f1.lb+"]["+f2.lb+"](["+f1.lb+"]×3)");}
        else{procF(f1,1);procF(f2,1);logLines.push("  "+p.nm+(round?" #"+round:"")+": ["+f1.lb+"] ["+f2.lb+"]");}
        g.ps[pid]=p;

        if(!isH){for(const pi of pPI){if(pi.type==="mirror"){const best=fv(pi.oppF1)>=fv(pi.oppF2)?pi.oppF1:pi.oppF2;g.ps[pid]=applyFaceAI(g.ps[pid],best,pi.mult);}}continue;}
        if(pPI.length>0){
          const pi=pPI[0];
          setBlessCtx({myF1:pi.myF1||f1,myF2:pi.myF2||f2,oppF1,oppF2});
          setGs(g);setBlessQ(queue);setBlessLog(logLines);
          setInteract({...pi,remainingPI:pPI.slice(1),ctx:"bless"});
          setSub(pi.type==="mirror"?"interact_mirror":pi.type==="choice"?"interact_choice":"interact_hammer");return;
        }
      }
      setGs(g);al("🎲神の恩恵:\n"+logLines.join("\n"));setBlessCtx(null);
      afterBlessRef.current(g);
    };
  });

  // ── Resolve interaction ──
  const resolveInteract=useCallback((action)=>{
    if(!gs||!interact)return;const g=dp(gs);let p=g.ps[0];const m=interact.mult||1;
    if(interact.type==="mirror"){p=applyFaceAI(p,action.face,m);al("🪞→["+action.face.lb+"]"+(m>1?"×"+m:""));}
    else if(interact.type==="choice"){
      let gp=0;
      if(action.res==="gold3")gp=3*m;else if(action.res==="vp2")p=addR(p,"vp",2*m);
      else if(action.res==="gold")gp=1*m;else if(action.res==="sun")p=addR(p,"sun",1*m);
      else if(action.res==="moon")p=addR(p,"moon",1*m);
      else if(action.res==="sun2")p=addR(p,"sun",2*m);else if(action.res==="moon2")p=addR(p,"moon",2*m);
      else if(action.res==="gold2")gp=2*m;
      if(gp>0&&hasHammer(p)){g.ps[0]=p;setGs(g);setInteract({type:"hammer",goldAmt:gp,remainingPI:interact.remainingPI||[],ctx:interact.ctx});setSub("interact_hammer");return;}
      if(gp>0)p=addR(p,"gold",gp);
    }else if(interact.type==="hammer"){
      let lapCompleted=false;
      if(interact.isExistingGold){
        // 既存gold→ハンマー注入（2周目継続）
        const r=injectHammer(p,action.toHammer||0);p=r.p;lapCompleted=r.lapCompleted;
      }else{
        const r=finalizeGold(p,interact.goldAmt,action.toHammer||0);p=r.p;lapCompleted=r.lapCompleted;
        if((action.toHammer||0)>0)al("🔨"+(action.toHammer)+"G→ハンマー"+(p.hLap>0?" ✓+VP!":""));
        // 新規ゴールドの残りでラップ継続
        const {leftover}=r;
        if(leftover>0&&hasHammer(p)){
          g.ps[0]=p;setGs(g);
          const remPI=interact.remainingPI||[];
          setInteract({type:"hammer",goldAmt:leftover,remainingPI:remPI,ctx:interact.ctx,oustNeeded:interact.oustNeeded});
          setSub("interact_hammer");return;
        }
      }
      if((action.toHammer||0)>0&&interact.isExistingGold)al("🔨"+(action.toHammer)+"G→ハンマー"+(p.hLap>0?" ✓+VP!":""));
      // ラップ完了後、まだ次ラップがあり手持ち金がある場合は継続プロンプト
      if(lapCompleted&&hasHammer(p)&&p.gold>0){
        g.ps[0]=p;setGs(g);
        const remPI=interact.remainingPI||[];
        setInteract({type:"hammer",goldAmt:p.gold,isExistingGold:true,remainingPI:remPI,ctx:interact.ctx,oustNeeded:interact.oustNeeded});
        setSub("interact_hammer");return;
      }
    }
    g.ps[0]=p;setGs(g);
    const remPI=interact.remainingPI||[];
    if(remPI.length>0){
      const next=remPI[0];setInteract({...next,remainingPI:remPI.slice(1),ctx:interact.ctx});
      setSub(next.type==="mirror"?"interact_mirror":next.type==="choice"?"interact_choice":"interact_hammer");return;
    }
    const ctx=interact.ctx;setInteract(null);setBlessCtx(null);
    if(ctx==="bless")procBlessRef.current(g,blessQ,blessLog);
    else if(ctx==="rein")advReinRef.current(g);
    else if(ctx==="sphinx")procSphinxRef.current(g);
    else if(ctx==="card_roll"&&cardRollState)cardRollRef.current(g,cardRollState.type,cardRollState.rolls,cardRollState.idx,cardRollState.fi||0,cardRollState.msg);
    else if(ctx==="post_card"){const lastCard=g.ps[0].cards[g.ps[0].cards.length-1];doPostCardRef.current(g,lastCard,interact.oustNeeded||false);}
    else if(ctx==="card"||ctx==="oust"){if(!extraUsed&&g.ps[0].sun>=2)setSub("extraPrompt");else{setSub("aiTurn");setTurn(1);}}
  },[gs,interact,blessQ,blessLog,al,extraUsed,cardRollState]);

  // ── After blessing ──
  useEffect(()=>{afterBlessRef.current=(g)=>{
    const aiCont=aiContRef.current;if(aiCont){aiContRef.current=null;aiCont(g);return;}
    const rc=g.ps[0].cards.filter(c=>c.tp==="reinforce");
    if(rc.length>0){setReinQ(rc.map(c=>({cid:c.cid,nm:c.nm})));setSub("rein_pick");}
    else{setSub("action");setBought([]);}
  };});

  // ── Reinforcement ──
  const pickRein=useCallback((idx)=>{const q=[...reinQ];const[picked]=q.splice(idx,1);setReinQ(q);setSub("rein_"+picked.cid);},[reinQ]);
  useEffect(()=>{advReinRef.current=(g)=>{setGs(g);if(reinQ.length>0){if(reinQ.length===1){const l=reinQ[0];setReinQ([]);setSub("rein_"+l.cid);}else setSub("rein_pick");}else{setSub("action");setBought([]);}};});

  const elderChoice=useCallback((doIt)=>{if(!gs)return;const g=dp(gs);if(doIt&&g.ps[0].gold>=3){g.ps[0].gold-=3;g.ps[0].vp+=4;al("⚙️長老:-3G→+4VP");}else al("⚙️長老:スキップ");advReinRef.current(g);},[gs,al]);
  const owlChoice=useCallback((res)=>{if(!gs)return;const g=dp(gs);const p=g.ps[0];
    if(res==="gold"){if(hasHammer(p)){g.ps[0]=p;setGs(g);al("⚙️フクロウ:+1G");setInteract({type:"hammer",goldAmt:1,remainingPI:[],ctx:"rein"});setSub("interact_hammer");return;}g.ps[0]=addR(p,"gold",1);}
    else if(res==="sun")g.ps[0]=addR(p,"sun",1);else g.ps[0]=addR(p,"moon",1);
    al("⚙️フクロウ:+1"+(res==="gold"?"G":res==="sun"?"☀":"🌙"));advReinRef.current(g);
  },[gs,al]);
  const hindChoice=useCallback((dN)=>{if(!gs)return;const g=dp(gs);const die=dN===1?g.ps[0].die1:g.ps[0].die2;const f=rollD(die);
    if(f.ef.mirror){const opp=lastOppRolls;if(opp&&opp.f1){al("⚙️牝鹿:[🪞鏡]");setGs(g);setBlessCtx({myF1:f,myF2:null,oppF1:opp.f1,oppF2:opp.f2});setInteract({type:"mirror",oppF1:opp.f1,oppF2:opp.f2,mult:1,remainingPI:[],ctx:"rein"});setSub("interact_mirror");return;}al("⚙️牝鹿:🪞なし");advReinRef.current(g);return;}
    if(f.ef.tripler){al("⚙️牝鹿:[×3]なし");advReinRef.current(g);return;}
    const res=applyFace(g.ps[0],f,false);
    if(res.needChoice){al("⚙️牝鹿:["+f.lb+"]");setGs(g);setInteract({type:"choice",kind:res.needChoice,mult:1,remainingPI:[],ctx:"rein"});setSub("interact_choice");return;}
    g.ps[0]=res.p;if(res.goldPending>0&&hasHammer(g.ps[0])){al("⚙️牝鹿:["+f.lb+"]");setGs(g);setInteract({type:"hammer",goldAmt:res.goldPending,remainingPI:[],ctx:"rein"});setSub("interact_hammer");return;}
    if(res.goldPending>0)g.ps[0]=addR(g.ps[0],"gold",res.goldPending);
    al("⚙️牝鹿:["+f.lb+"]");advReinRef.current(g);
  },[gs,al,lastOppRolls]);

  // ── Forging ──
  const enterForge=useCallback(()=>{setSub("forging");setBought([]);},[]);
  const buyPool=useCallback((pid)=>{if(!gs)return;const g=dp(gs);const pool=g.sanc.find(p=>p.pid===pid);if(!pool||pool.qty<=0||g.ps[0].gold<pool.cost||bought.includes(pid))return;g.ps[0].gold-=pool.cost;pool.qty--;setGs(g);setPending({...pool.face});setBought(prev=>[...prev,pid]);setSub("forgePlace");al("🔨["+pool.face.lb+"]"+pool.cost+"G");},[gs,bought,al]);
  const placeFace=useCallback((dN,idx)=>{if(!gs||!pending)return;const g=dp(gs);const die=dN===1?g.ps[0].die1:g.ps[0].die2;g.ps[0].rem.push(die[idx]);die[idx]={id:pending.id,ef:pending.ef,lb:pending.lb,co:pending.co};setGs(g);setPending(null);al("✨"+(dN===1?"光":"闇")+(idx+1)+"→["+pending.lb+"]");if(mirrorForge){setMirrorForge(false);doPostOustRef.current(g);return;}setSub("forging");},[gs,pending,al,mirrorForge]);
  const finishForge=useCallback(()=>{if(!bought.length){setSub("action");return;}toEnd(gs);},[bought,gs]);
  const toEnd=useCallback(g=>{if(!extraUsed&&g&&g.ps[0].sun>=2)setSub("extraPrompt");else{setSub("aiTurn");setTurn(1);}},[extraUsed]);

  // ── Buy Card (with portal + oust) ──

  const buyCard=useCallback((cid)=>{
    if(!gs)return;const g=dp(gs);const cd=g.cards.find(c=>c.cid===cid&&c.qty>0);
    if(!cd||!canPay(g.ps[0],cd.cost))return;
    g.ps[0]=pay(g.ps[0],cd.cost);cd.qty--;let p=g.ps[0];let msg="📜"+cd.nm+"("+cd.vp+"VP)";
    const targetPortal=cd.portal;
    const oustNeeded=g.ps[1].portal===targetPortal;
    p.portal=targetPortal;
    if(oustNeeded){g.ps[1].portal="start";msg+="\n  🔄AIを押し退け！";}
    // Non-gold IE
    if(cd.ie){if(cd.ie.moon)p=addR(p,"moon",cd.ie.moon);if(cd.ie.sun)p=addR(p,"sun",cd.ie.sun);}
    if(cd.tp==="chest"){p.chestN++;p.gMax=12+p.chestN*4;p.sMax=6+p.chestN*3;p.mMax=6+p.chestN*3;msg+=" 上限UP";}
    if(cd.tp==="hammer")msg+=" 🔨獲得";
    if(cd.cid==="minotaur"){const o=g.ps[1];const f1=rollD(o.die1),f2=rollD(o.die2);[f1,f2].forEach(f=>{if(f.ef.gold)o.gold=Math.max(0,o.gold-f.ef.gold);if(f.ef.sun)o.sun=Math.max(0,o.sun-f.ef.sun);if(f.ef.moon)o.moon=Math.max(0,o.moon-f.ef.moon);});msg+="\n  ミノタウルス→AI["+f1.lb+"]["+f2.lb+"]";g.ps[1]=o;}
    p.vp+=cd.vp;p.cards.push({cid:cd.cid,nm:cd.nm,tp:cd.tp,vp:cd.vp});g.ps[0]=p;
    // IE gold → hammer
    const goldIE=cd.ie?.gold||0;
    if(goldIE>0&&hasHammer(p)){setGs(g);al(msg+(cd.ie?" 即時！":""));setInteract({type:"hammer",goldAmt:goldIE,remainingPI:[],ctx:"post_card",oustNeeded});setSub("interact_hammer");return;}
    if(goldIE>0)g.ps[0]=addR(g.ps[0],"gold",goldIE);
    if(cd.ie)msg+=" 即時！";
    setGs(g);al(msg);
    doPostCardRef.current(g,cd,oustNeeded);
  },[gs,al]);

  // After IE gold resolved → card special effects
  useEffect(()=>{
    doPostCardRef.current=(g,cd,oustNeeded)=>{
      if(!cd){cd=g.ps[0].cards[g.ps[0].cards.length-1];}
      if(cd.tp==="sphinx"){setSub("sphinx_choose");return;}  // sphinxStart will use cardRollState.oustNeeded via sphinxState
      if(cd.tp==="mirror"){setPending({...MF});setMirrorForge(true);setSub("forgePlace");return;}
      if(cd.tp==="helmet"){setPending({...TF});setMirrorForge(true);setSub("forgePlace");return;}
      if(cd.cid==="cancer"){const rolls=[];for(let i=0;i<2;i++)rolls.push({f1:rollD(g.ps[0].die1),f2:rollD(g.ps[0].die2)});setCardRollState({type:"cancer",rolls,idx:0,fi:0,msg:"蟹座:",oustNeeded});cardRollRef.current(g,"cancer",rolls,0,0,"蟹座:");return;}
      if(cd.cid==="satyr"){const o=g.ps[1];const rolls=[{f1:rollD(o.die1),f2:rollD(o.die2)}];setCardRollState({type:"satyr",rolls,idx:0,fi:0,msg:"サテュロス:",oustNeeded});cardRollRef.current(g,"satyr",rolls,0,0,"サテュロス:");return;}
      doPostOustRef.current(g,oustNeeded);
    };
  });

  // After card effects → oust blessing if needed → toEnd
  useEffect(()=>{
    doPostOustRef.current=(g,oustNeeded)=>{
      if(oustNeeded){doOustBlessing(g,1,(gA)=>toEnd(gA));}
      else toEnd(g);
    };
  });

  // ── Card Roll (cancer/satyr) → doPostOust instead of toEnd ──
  useEffect(()=>{
    cardRollRef.current=(g,type,rolls,idx,fi,msg)=>{
      let p=g.ps[0];
      while(idx<rolls.length){
        const roll=rolls[idx];const faces=roll.f2?[roll.f1,roll.f2]:[roll.f1];
        if(fi===0)msg+="\n  #"+(idx+1)+":";
        while(fi<faces.length){const f=faces[fi];fi++;msg+="["+f.lb+"]";
          if(f.ef.mirror){if(lastOppRolls&&lastOppRolls.f1){msg+="→🪞";g.ps[0]=p;setGs(g);setCardRollState({type,rolls,idx,fi,msg});setBlessCtx({myF1:f,myF2:null,oppF1:lastOppRolls.f1,oppF2:lastOppRolls.f2});setInteract({type:"mirror",oppF1:lastOppRolls.f1,oppF2:lastOppRolls.f2,mult:1,remainingPI:[],ctx:"card_roll"});setSub("interact_mirror");return;}}
          else if(!f.ef.tripler){const res=applyFace(p,f,false);
            if(res.needChoice){g.ps[0]=p;setGs(g);setCardRollState({type,rolls,idx,fi,msg});setInteract({type:"choice",kind:res.needChoice,mult:1,remainingPI:[],ctx:"card_roll"});setSub("interact_choice");return;}
            p=res.p;if(res.goldPending>0){if(hasHammer(p)){g.ps[0]=p;setGs(g);setCardRollState({type,rolls,idx,fi,msg});setInteract({type:"hammer",goldAmt:res.goldPending,remainingPI:[],ctx:"card_roll"});setSub("interact_hammer");return;}p=addR(p,"gold",res.goldPending);}
          }
        }idx++;fi=0;
      }
      g.ps[0]=p;setGs(g);al(msg);const ouN=cardRollState?.oustNeeded||false;setCardRollState(null);doPostOustRef.current(g,ouN);
    };
  });

  // ── Sphinx → doPostOust instead of toEnd ──
  const sphinxStart=useCallback((dN)=>{if(!gs)return;const ouN=cardRollState?.oustNeeded||false;const sState={dN,rem:4,msg:"🦁スフィンクス:"+(dN===1?"光":"闇")+"×4:",oustNeeded:ouN};setSphinxState(sState);procSphinxRef.current(dp(gs),sState);},[gs,cardRollState]);
  useEffect(()=>{
    procSphinxRef.current=(g,ssInit)=>{
      const ss=ssInit??sphinxState;if(!ss)return;let{dN,rem,msg}=ss;let p=g.ps[0];const die=dN===1?p.die1:p.die2;
      while(rem>0){const f=rollD(die);rem--;
        if(f.ef.mirror){if(lastOppRolls&&lastOppRolls.f1){msg+="\n  #"+(4-rem)+":[🪞鏡]→選択";g.ps[0]=p;setGs(g);setSphinxState({dN,rem,msg});setBlessCtx({myF1:f,myF2:null,oppF1:lastOppRolls.f1,oppF2:lastOppRolls.f2});setInteract({type:"mirror",oppF1:lastOppRolls.f1,oppF2:lastOppRolls.f2,mult:1,remainingPI:[],ctx:"sphinx"});setSub("interact_mirror");return;}else msg+="\n  #"+(4-rem)+":[🪞]なし";}
        else if(f.ef.tripler){msg+="\n  #"+(4-rem)+":[×3]なし";}
        else{const res=applyFace(p,f,false);if(res.needChoice){msg+="\n  #"+(4-rem)+":["+f.lb+"]";g.ps[0]=p;setGs(g);setSphinxState({dN,rem,msg});setInteract({type:"choice",kind:res.needChoice,mult:1,remainingPI:[],ctx:"sphinx"});setSub("interact_choice");return;}p=res.p;if(res.goldPending>0&&hasHammer(p)){msg+="\n  #"+(4-rem)+":["+f.lb+"]";g.ps[0]=p;setGs(g);setSphinxState({dN,rem,msg});setInteract({type:"hammer",goldAmt:res.goldPending,remainingPI:[],ctx:"sphinx"});setSub("interact_hammer");return;}if(res.goldPending>0)p=addR(p,"gold",res.goldPending);msg+="\n  #"+(4-rem)+":["+f.lb+"]";}
      }g.ps[0]=p;setGs(g);al(msg);const ouN=ss?.oustNeeded||false;setSphinxState(null);doPostOustRef.current(g,ouN);
    };
  });

  // ── Extra/Pass ──
  const doExtra=useCallback(()=>{if(!gs)return;const g=dp(gs);g.ps[0].sun-=2;setGs(g);setExtraUsed(true);setBought([]);al("⚡追加(-2☀)");setSub("action");},[gs,al]);
  const skipExtra=useCallback(()=>{setSub("aiTurn");setTurn(1);},[]);
  const passTurn=useCallback(()=>{if(!extraUsed&&gs&&gs.ps[0].sun>=2)setSub("extraPrompt");else{setSub("aiTurn");setTurn(1);}},[extraUsed,gs]);

  // ── AI Turn ──
  const doAiTurn=useCallback(()=>{
    if(!gs)return;const g=dp(gs);let ai=g.ps[1];let msg="🤖AI:\n";
    const queue=[];let lastOpp=null;
    for(let r=0;r<2;r++){const rolls=[];for(let pid=0;pid<2;pid++)rolls.push({pid,f1:rollD(g.ps[pid].die1),f2:rollD(g.ps[pid].die2)});
      for(const{pid,f1,f2}of rolls){const opp=rolls.find(x=>x.pid!==pid);queue.push({pid,f1,f2,oppF1:opp.f1,oppF2:opp.f2,round:r+1});if(pid===0)lastOpp={f1,f2};}}
    setLastOppRolls(lastOpp);setGs(g);setBlessQ(queue);setBlessLog([]);setTurn(1);
    aiContRef.current=(gA)=>{
      let ai2=gA.ps[1];let m2="";
      for(const c of ai2.cards.filter(c=>c.tp==="reinforce")){
        if(c.cid==="elder"&&ai2.gold>=3){ai2.gold-=3;ai2.vp+=4;m2+="  長老+4VP\n";}
        if(c.cid==="guardian_owl"){const r=ai2.sun<ai2.moon?"sun":ai2.moon<ai2.sun?"moon":"gold";if(r==="gold")ai2.gold=Math.min(ai2.gold+1,ai2.gMax);else if(r==="sun")ai2.sun=Math.min(ai2.sun+1,ai2.sMax);else ai2.moon=Math.min(ai2.moon+1,ai2.mMax);m2+="  フクロウ\n";}
        if(c.cid==="hind"){const f=rollD(ri(2)===0?ai2.die1:ai2.die2);ai2=applyFaceAI(ai2,f);m2+="  牝鹿["+f.lb+"]\n";}
      }
      if(hasHammer(ai2)&&ai2.gold>0){
        // Fill current lap as much as possible, then continue to next lap if available
        while(hasHammer(ai2)&&ai2.gold>0){
          const inj=Math.min(ai2.gold,15-ai2.hFill);
          if(inj<=0)break;
          ai2.gold-=inj;ai2.hFill+=inj;
          if(ai2.hFill>=15){const vp=ai2.hLap%2===0?10:15;ai2.vp+=vp;ai2.hLap++;ai2.hFill=0;m2+="  🔨+"+vp+"VP\n";}
          else break; // lap not complete, stop injecting
        }
      }
      // REINFORCE: 決断直前の状態特徴量を蓄積
      {const feats=extractGameFeats(ai2);const fa=featAccumRef.current;fa.count++;for(const k of Object.keys(feats))fa.sums[k]=(fa.sums[k]||0)+feats[k];}
      const bp=[];const dec=aiAct(ai2,gA.ps[0],gA.sanc,gA.cards,gA.rnd,bp);
      if(dec.t==="f"){
        const pools=dec.pools||[];
        const sim=simForge(ai2,pools,(ROUNDS-gA.rnd+1)*2);
        if(sim){
          for(const pool of pools){const sp=gA.sanc.find(p=>p.pid===pool.pid);if(sp)sp.qty--;}
          ai2.die1=[...sim.die1];ai2.die2=[...sim.die2];ai2.gold=sim.gold;
          m2+="  鍛造"+pools.map(p=>"["+p.face.lb+"]("+p.cost+"G)").join("")+"\n";
        }
      }
      else if(dec.t==="c"){const cd=gA.cards.find(c=>c.cid===dec.c.cid&&c.qty>0);if(cd&&canPay(ai2,cd.cost)){ai2=pay(ai2,cd.cost);cd.qty--;ai2.vp+=cd.vp;
        // AI portal + oust
        const tp=cd.portal;const oustH=gA.ps[0].portal===tp;ai2.portal=tp;if(oustH){gA.ps[0].portal="start";m2+="  🔄あなたを押退け！\n";}
        if(cd.ie){if(cd.ie.gold)ai2.gold=cl(ai2.gold+cd.ie.gold,0,ai2.gMax);if(cd.ie.moon)ai2.moon=cl(ai2.moon+cd.ie.moon,0,ai2.mMax);}
        if(cd.tp==="sphinx"){const die=ri(2)===0?ai2.die1:ai2.die2;for(let i=0;i<4;i++)ai2=applyFaceAI(ai2,rollD(die));}
        if(cd.cid==="cancer"){for(let i=0;i<2;i++){ai2=applyFaceAI(ai2,rollD(ai2.die1));ai2=applyFaceAI(ai2,rollD(ai2.die2));}}
        if(cd.tp==="chest"){ai2.chestN++;ai2.gMax=12+ai2.chestN*4;ai2.sMax=6+ai2.chestN*3;ai2.mMax=6+ai2.chestN*3;}
        if(cd.cid==="minotaur"){const h=gA.ps[0];const f1=rollD(h.die1),f2=rollD(h.die2);let lost=[];[f1,f2].forEach(f=>{if(f.ef.gold&&h.gold>0){lost.push(-f.ef.gold+"G");h.gold=Math.max(0,h.gold-f.ef.gold);}if(f.ef.sun&&h.sun>0){lost.push(-f.ef.sun+"☀");h.sun=Math.max(0,h.sun-f.ef.sun);}if(f.ef.moon&&h.moon>0){lost.push(-f.ef.moon+"🌙");h.moon=Math.max(0,h.moon-f.ef.moon);}});m2+="  ミノタウルス→あなた["+f1.lb+"]["+f2.lb+"]"+(lost.length?lost.join(""):"(損失なし)")+"\n";gA.ps[0]=h;}
        if(cd.cid==="satyr"){const h=gA.ps[0];const f1=rollD(h.die1),f2=rollD(h.die2);ai2=applyFaceAI(ai2,f1);ai2=applyFaceAI(ai2,f2);m2+="  サテュロス→あなた["+f1.lb+"]["+f2.lb+"]奪取\n";}
        if(cd.tp==="mirror"){const t=aiFT(ai2);const d=t.d===1?ai2.die1:ai2.die2;ai2.rem.push(d[t.i]);d[t.i]={...MF};}
        if(cd.tp==="helmet"){const t=aiFT(ai2);const d=t.d===1?ai2.die1:ai2.die2;ai2.rem.push(d[t.i]);d[t.i]={...TF};}
        ai2.cards.push({cid:cd.cid,nm:cd.nm,tp:cd.tp,vp:cd.vp});m2+="  "+cd.nm+"("+cd.vp+"VP)\n";
        // Oust blessing for human
        if(oustH){
          gA.ps[1]=ai2;gA.ps[1]=ai2;setGs(gA);al(msg+m2);
          doOustBlessing(gA,0,(gAfterOust)=>{finishAiTurn(gAfterOust,msg+m2);});return;
        }
      }}else m2+="  パス\n";
      if(aiWantExtra(ai2,gA.ps[0],gA.sanc,gA.cards,gA.rnd)){ai2.sun-=2;const d2=aiAct(ai2,gA.ps[0],gA.sanc,gA.cards,gA.rnd,[]);if(d2.t==="c"){const cd=gA.cards.find(c=>c.cid===d2.c.cid&&c.qty>0);if(cd&&canPay(ai2,cd.cost)){ai2=pay(ai2,cd.cost);cd.qty--;ai2.vp+=cd.vp;
        // ポータル移動＋oust
        if(cd.portal){const oustH2=gA.ps[0].portal===cd.portal;ai2.portal=cd.portal;if(oustH2){gA.ps[0].portal="start";m2+="  🔄あなたを押退け！\n";}}
        // カード効果
        if(cd.ie){if(cd.ie.gold)ai2.gold=cl(ai2.gold+cd.ie.gold,0,ai2.gMax);if(cd.ie.moon)ai2.moon=cl(ai2.moon+cd.ie.moon,0,ai2.mMax);}
        if(cd.tp==="chest"){ai2.chestN++;ai2.gMax=12+ai2.chestN*4;ai2.sMax=6+ai2.chestN*3;ai2.mMax=6+ai2.chestN*3;}
        if(cd.cid==="minotaur"){const h=gA.ps[0];const f1=rollD(h.die1),f2=rollD(h.die2);let lost=[];[f1,f2].forEach(f=>{if(f.ef.gold&&h.gold>0){lost.push(-f.ef.gold+"G");h.gold=Math.max(0,h.gold-f.ef.gold);}if(f.ef.sun&&h.sun>0){lost.push(-f.ef.sun+"☀");h.sun=Math.max(0,h.sun-f.ef.sun);}if(f.ef.moon&&h.moon>0){lost.push(-f.ef.moon+"🌙");h.moon=Math.max(0,h.moon-f.ef.moon);}});m2+="  ミノタウルス→あなた["+f1.lb+"]["+f2.lb+"]"+(lost.length?lost.join(""):"(損失なし)")+"\n";gA.ps[0]=h;}
        if(cd.cid==="satyr"){const h=gA.ps[0];const f1=rollD(h.die1),f2=rollD(h.die2);ai2=applyFaceAI(ai2,f1);ai2=applyFaceAI(ai2,f2);m2+="  サテュロス→あなた["+f1.lb+"]["+f2.lb+"]奪取\n";}
        if(cd.tp==="mirror"){const t=aiFT(ai2);const d=t.d===1?ai2.die1:ai2.die2;ai2.rem.push(d[t.i]);d[t.i]={...MF};}
        if(cd.tp==="helmet"){const t=aiFT(ai2);const d=t.d===1?ai2.die1:ai2.die2;ai2.rem.push(d[t.i]);d[t.i]={...TF};}
        if(cd.tp==="sphinx"){const die=ri(2)===0?ai2.die1:ai2.die2;for(let i=0;i<4;i++)ai2=applyFaceAI(ai2,rollD(die));}
        if(cd.cid==="cancer"){for(let i=0;i<2;i++){ai2=applyFaceAI(ai2,rollD(ai2.die1));ai2=applyFaceAI(ai2,rollD(ai2.die2));}}
        ai2.cards.push({cid:cd.cid,nm:cd.nm,tp:cd.tp,vp:cd.vp});m2+="  ⚡"+cd.nm+"\n";}}}
      gA.ps[1]=ai2;setGs(gA);al(msg+m2);finishAiTurn(gA,msg+m2);
    };
    procBlessRef.current(g,queue,[]);
  },[gs,al,doOustBlessing]);

  const finishAiTurn=useCallback((g)=>{
    if(g.rnd>=ROUNDS){
      setGs(g);setPhase("gameOver");
      al("🏆"+g.ps[0].vp+"VP vs "+g.ps[1].vp+"VP");
      al(g.ps[0].vp>g.ps[1].vp?"🎉勝利！":g.ps[0].vp<g.ps[1].vp?"😈敗北":"🤝引分");
      // 対人戦結果を記録＆REINFORCE重みナッジ
      const humanVP=g.ps[0].vp,aiVP=g.ps[1].vp;
      const outcome=aiVP>humanVP?1:aiVP<humanVP?-1:0;
      const result=aiVP>humanVP?'ai':aiVP<humanVP?'human':'draw';
      const fa=featAccumRef.current;
      if(fa.count>0){
        const avgFeats={};for(const k of Object.keys(fa.sums))avgFeats[k]=fa.sums[k]/fa.count;
        // nudgeWeightsFromGame(outcome,Math.abs(aiVP-humanVP),avgFeats); // 現在は自己対戦学習のみ使用
      }
      featAccumRef.current={count:0,sums:{}};
      const entry={result,humanVP,aiVP,date:Date.now()};
      const newHist=[...loadPvpHistory(),entry];
      savePvpHistory(newHist);
      setPvpHistory(newHist);
      lastGameResultRef.current=result;
      setLearnState(null);
    }
    else{g.rnd++;setGs(g);al("--- R"+g.rnd+" ---\n👤あなたのターン");setTurn(0);setSub("blessing");resetAll();}
  },[al]);

  // ── Render ──
  const h=gs?.ps[0],a=gs?.ps[1];
  const C={bg:"#0d1b2a",bg2:"#1b263b",gold:"#f5c542",sun:"#ff6b35",moon:"#5b7fc7",vp:"#4caf50",txt:"#e0e1dd"};
  const [trainLog,setTrainLog]=useState([]);const [training,setTraining]=useState(false);
  const doTrain=useCallback(async(steps)=>{
    setTraining(true);setTrainLog(["🧠トレーニング開始..."]);
    for(let s=0;s<steps;s++){
      setTrainLog(p=>[...p,`▶ Step${s+1}/${steps} 処理中...`]);
      const sc=await evolveStep(40,0.08,(ki,total,key,base,sUp,sDn)=>{
        const marker=sUp>base+0.3?'↑':sDn>base+0.3?'↓':'-';
        setTrainLog(p=>{const lines=[...p];lines[lines.length-1]=`▶ Step${s+1}/${steps}: [${ki}/${total}] ${key} ${marker}`;return lines;});
      });
      setTrainLog(p=>{const lines=[...p];lines[lines.length-1]=`✓ Step${s+1}/${steps}: 平均VP差${sc>=0?'+':''}${sc.toFixed(2)}`;return lines;});
    }
    setTrainLog(p=>[...p,"✅完了！重みをlocalStorageに保存しました"]);
    setTraining(false);
  },[]);

  // ゲーム後の自己対戦強化（敗北後は多めに回す）
  const doPostGameLearn=useCallback(async()=>{
    setLearnState('learning');
    const result=lastGameResultRef.current;
    const steps=result==='human'?2:1;
    for(let s=0;s<steps;s++) await evolveStep(40,0.08);
    setLearnState('done');
  },[]);

  if(phase==="title")return(<div style={{minHeight:"100vh",background:"linear-gradient(135deg,"+C.bg+","+C.bg2+",#415a77)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:"'Noto Sans JP',sans-serif",color:C.txt,gap:12}}>
    <div style={{fontSize:64,marginBottom:8}}>⚔️</div>
    <h1 style={{fontSize:42,fontWeight:800,letterSpacing:4,margin:"0 0 8px",background:"linear-gradient(90deg,"+C.gold+","+C.sun+")",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>DICE FORGE</h1>
    <p style={{fontSize:16,opacity:.7}}>AI対戦 v8 — 特徴量ベース自己対戦学習</p>
    <button onClick={start} style={{padding:"16px 48px",fontSize:20,fontWeight:700,background:"linear-gradient(135deg,"+C.gold+","+C.sun+")",color:C.bg,border:"none",borderRadius:12,cursor:"pointer",marginTop:16}}>ゲーム開始</button>
    <div style={{marginTop:24,padding:16,background:"rgba(255,255,255,.06)",borderRadius:12,width:320,textAlign:"center"}}>
      <div style={{fontSize:13,fontWeight:700,marginBottom:8,color:C.gold}}>🧠 AI自己対戦トレーニング</div>
      <div style={{fontSize:11,opacity:.6,marginBottom:10}}>AI vs AI で対戦し重みを自動調整します</div>
      <div style={{display:"flex",gap:6,justifyContent:"center",marginBottom:8}}>
        {[3,10,30].map(n=>(<button key={n} disabled={training} onClick={()=>doTrain(n)} style={{padding:"6px 14px",fontSize:12,fontWeight:700,background:C.moon+"33",color:C.moon,border:"1px solid "+C.moon+"55",borderRadius:6,cursor:training?"not-allowed":"pointer",opacity:training?.4:1}}>{n}ステップ</button>))}
        <button disabled={training} onClick={()=>{try{localStorage.removeItem('df_weights');Object.assign(W,JSON.parse(JSON.stringify({goldVal:0.358,goldHammerVal:0.402,sunVal:1.252,moonVal:0.962,vpFaceVal:0.736,pick2Val:1.685,pick3Val:1.464,pick2smgVal:2.202,mirrorVal:2.860,triplerMult:1.121,oustBonus:2.5,oustFullPenalty:1.2,hammerProgress:0.377,chestVal:1.219,passivePenalty:0.772,lightDieSunBonus:1.710,lightDie12GBonus:1.254,darkDieTriplerBonus:0.732,oppPredictWeight:1.609,reinforceDefaultVal:0.8,f_reinforceEarly:2.5,f_hammerEarly:4.0,f_chestCap:3.0,f_chestEarly:3.8,f_oppDieRoll:1.5,f_vpLatePerVP:0.40})));setTrainLog(["🔄重みをリセット"]);}catch(e){}}} style={{padding:"6px 12px",fontSize:11,background:"rgba(255,80,80,.2)",color:"#ff8080",border:"1px solid rgba(255,80,80,.3)",borderRadius:6,cursor:"pointer"}}>リセット</button>
      </div>
      {trainLog.length>0&&<div style={{maxHeight:80,overflowY:"auto",fontSize:10,textAlign:"left",background:"rgba(0,0,0,.3)",borderRadius:6,padding:6}}>{trainLog.map((l,i)=><div key={i}>{l}</div>)}</div>}
    </div>
  </div>);
  if(!gs)return null;
  const Rs=({p,label})=>{
    const remR=(ROUNDS-(gs?.rnd||1)+1)*2;
    const ev=evalPosition(p,remR).toFixed(1);
    const dq=dieQuality(p,remR).toFixed(1);
    return(<div style={{display:"flex",gap:10,alignItems:"center",padding:"6px 12px",background:"rgba(255,255,255,.05)",borderRadius:8,flexWrap:"wrap",fontSize:13}}>
      <span style={{fontWeight:700,minWidth:55}}>{label}</span>
      <span style={{color:C.gold}}>💰{p.gold}/{p.gMax}</span>
      <span style={{color:C.sun}}>☀{p.sun}/{p.sMax}</span>
      <span style={{color:C.moon}}>🌙{p.moon}/{p.mMax}</span>
      <span style={{color:C.vp,fontWeight:700}}>⭐{p.vp}VP</span>
      {hasHammer(p)&&<span style={{color:"#795548"}}>🔨{p.hFill}/15(L{p.hLap+1})</span>}
      <span style={{opacity:.5,fontSize:10}}>📍{PORTAL_NAMES[p.portal]||"スタート"}</span>
      <span style={{fontSize:10,color:"#80cbc4",marginLeft:4}} title={"評価値(ダイス:"+dq+")"}>📊{ev}(🎲{dq})</span>
    </div>);
  };
  const Fc=({faces,dN,click,onC})=>(<div style={{display:"flex",gap:3,flexWrap:"wrap"}}>{faces.map((f,i)=>(<div key={i} onClick={()=>click&&onC(dN,i)} style={{width:42,height:42,display:"flex",alignItems:"center",justifyContent:"center",background:f.co+"22",border:"2px solid "+(click?f.co:f.co+"55"),borderRadius:7,fontSize:10,fontWeight:600,color:f.co,cursor:click?"pointer":"default"}}>{f.lb}</div>))}</div>);
  const B=({onClick,children,disabled,sec})=>(<button onClick={onClick} disabled={disabled} style={{padding:"8px 16px",fontSize:13,fontWeight:700,width:"100%",background:sec?"rgba(255,255,255,.08)":"linear-gradient(135deg,"+C.gold+","+C.sun+")",color:sec?C.txt:C.bg,border:"none",borderRadius:8,cursor:disabled?"not-allowed":"pointer",opacity:disabled?.4:1}}>{children}</button>);
  const Sm=({onClick,children,disabled,title})=>(<button onClick={onClick} disabled={disabled} title={title} style={{padding:"3px 8px",fontSize:10,fontWeight:600,background:C.gold+"22",color:C.gold,border:"1px solid "+C.gold+"44",borderRadius:5,cursor:disabled?"not-allowed":"pointer",opacity:disabled?.35:1}}>{children}</button>);
  const phL={"blessing":"🎲恩恵","rein_pick":"⚙️強化順","rein_elder":"🧙長老","rein_guardian_owl":"🦉フクロウ","rein_hind":"🦌牝鹿","action":"⚔️アクション","forging":"🔨鍛造","forgePlace":"🔨交換先","extraPrompt":"⚡追加？","aiTurn":"🤖AI","sphinx_choose":"🦁スフィンクス","interact_mirror":"🪞鏡","interact_choice":"🎯選択","interact_hammer":"🔨ハンマー"};

  // Context display for mirror/choice: show what both dice rolled
  const ctxInfo=blessCtx?(
    <div style={{fontSize:10,opacity:.7,marginBottom:4,padding:"3px 6px",background:"rgba(255,255,255,.06)",borderRadius:4}}>
      あなたの出目: [{blessCtx.myF1?.lb||"?"}]{blessCtx.myF2?" ["+blessCtx.myF2.lb+"]":""}
      {" "}| 相手の出目: [{blessCtx.oppF1?.lb||"?"}] [{blessCtx.oppF2?.lb||"?"}]
    </div>
  ):null;

  return(<div style={{minHeight:"100vh",background:"linear-gradient(135deg,"+C.bg+","+C.bg2+",#415a77)",fontFamily:"'Noto Sans JP',sans-serif",color:C.txt,padding:12}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10,flexWrap:"wrap",gap:6}}>
      <h2 style={{margin:0,fontSize:18,fontWeight:800,background:"linear-gradient(90deg,"+C.gold+","+C.sun+")",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>⚔️DICE FORGE</h2>
      <span style={{fontSize:13,color:C.gold,fontWeight:700}}>R{gs.rnd}/{ROUNDS}</span>
    </div>
    <div style={{display:"flex",flexDirection:"column",gap:4,marginBottom:10}}><Rs p={h} label="👤あなた"/><Rs p={a} label="🤖AI"/></div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        <div style={{background:"rgba(255,255,255,.04)",borderRadius:10,padding:10}}><div style={{fontSize:12,fontWeight:700,marginBottom:6,opacity:.8}}>🎲あなたのダイス</div><div style={{marginBottom:4}}><span style={{fontSize:10,opacity:.5}}>光</span><Fc faces={h.die1} dN={1} click={sub==="forgePlace"} onC={placeFace}/></div><div><span style={{fontSize:10,opacity:.5}}>闇</span><Fc faces={h.die2} dN={2} click={sub==="forgePlace"} onC={placeFace}/></div></div>
        <div style={{background:"rgba(255,255,255,.04)",borderRadius:10,padding:10}}><div style={{fontSize:12,fontWeight:700,marginBottom:6,opacity:.8}}>🤖AIダイス</div><div style={{marginBottom:4}}><span style={{fontSize:10,opacity:.5}}>光</span><Fc faces={a.die1} dN={1} click={false} onC={()=>{}}/></div><div><span style={{fontSize:10,opacity:.5}}>闇</span><Fc faces={a.die2} dN={2} click={false} onC={()=>{}}/></div></div>
        <div style={{background:"rgba(255,255,255,.04)",borderRadius:10,padding:10}}><div style={{fontSize:12,fontWeight:700,marginBottom:4,opacity:.8}}>📜カード</div>
          <div style={{fontSize:10,opacity:.5}}>あなた:</div><div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:4}}>{h.cards.length===0?<span style={{fontSize:10,opacity:.3}}>なし</span>:h.cards.map((c,i)=><span key={i} style={{padding:"1px 6px",background:C.gold+"22",borderRadius:4,fontSize:10,color:C.gold}}>{c.nm}</span>)}</div>
          <div style={{fontSize:10,opacity:.5}}>AI:</div><div style={{display:"flex",gap:3,flexWrap:"wrap"}}>{a.cards.length===0?<span style={{fontSize:10,opacity:.3}}>なし</span>:a.cards.map((c,i)=><span key={i} style={{padding:"1px 6px",background:C.moon+"22",borderRadius:4,fontSize:10,color:C.moon}}>{c.nm}</span>)}</div>
        </div>
        {/* Portal map */}
        <div style={{background:"rgba(255,255,255,.04)",borderRadius:10,padding:10}}>
          <div style={{fontSize:12,fontWeight:700,marginBottom:6,opacity:.8}}>🗺️ポータル</div>
          <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
            <div style={{padding:"2px 6px",borderRadius:4,fontSize:10,background:h.portal==="start"?"rgba(245,197,66,.2)":"rgba(255,255,255,.05)",border:a.portal==="start"?"1px solid #5b7fc7":"1px solid transparent"}}>
              🏠{h.portal==="start"?"👤":""}{a.portal==="start"?"🤖":""}
            </div>
            {PORTALS.map(pt=>(<div key={pt} style={{padding:"2px 6px",borderRadius:4,fontSize:10,background:h.portal===pt?"rgba(245,197,66,.2)":a.portal===pt?"rgba(91,127,199,.2)":"rgba(255,255,255,.05)"}}>
              {PORTAL_NAMES[pt]}{h.portal===pt?"👤":""}{a.portal===pt?"🤖":""}
            </div>))}
          </div>
        </div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        <div style={{background:"rgba(255,255,255,.04)",borderRadius:10,padding:10,border:"1px solid "+C.gold+"33"}}>
          <div style={{fontSize:12,fontWeight:700,marginBottom:6,color:C.gold}}>{phL[sub]||(phase==="gameOver"?"🏆結果":"")}</div>

          {sub==="blessing"&&<B onClick={doBlessing}>🎲ダイスを振る</B>}

          {sub==="interact_mirror"&&interact&&(<div style={{display:"flex",flexDirection:"column",gap:6}}>{ctxInfo}<div style={{fontSize:11}}>🪞相手の出目から選択{interact.mult>1?"(×"+interact.mult+")":""}:</div><div style={{display:"flex",gap:6}}><B onClick={()=>resolveInteract({face:interact.oppF1})}>[{interact.oppF1.lb}]</B><B onClick={()=>resolveInteract({face:interact.oppF2})}>[{interact.oppF2.lb}]</B></div></div>)}

          {sub==="interact_choice"&&interact&&(<div style={{display:"flex",flexDirection:"column",gap:6}}>
            {ctxInfo}
            <div style={{fontSize:11}}>🎯選択{interact.mult>1?"(×"+interact.mult+")":""}:</div>
            {interact.kind==="pick2"&&<div style={{display:"flex",gap:6}}><B onClick={()=>resolveInteract({res:"gold3"})}>💰3G</B><B onClick={()=>resolveInteract({res:"vp2"})}>⭐2VP</B></div>}
            {interact.kind==="pick3"&&<div style={{display:"flex",gap:6}}><B onClick={()=>resolveInteract({res:"gold"})}>💰1G</B><B onClick={()=>resolveInteract({res:"sun"})}>☀1☀</B><B onClick={()=>resolveInteract({res:"moon"})}>🌙1🌙</B></div>}
            {interact.kind==="pick2smg"&&<div style={{display:"flex",gap:6}}><B onClick={()=>resolveInteract({res:"sun2"})}>☀2☀</B><B onClick={()=>resolveInteract({res:"moon2"})}>🌙2🌙</B><B onClick={()=>resolveInteract({res:"gold2"})}>💰2G</B></div>}
          </div>)}

          {sub==="interact_hammer"&&interact&&(()=>{
            const max=Math.min(interact.goldAmt,15-h.hFill);
            return(<div style={{display:"flex",flexDirection:"column",gap:6}}>
              <div style={{fontSize:11}}>🔨{interact.goldAmt}G取得！配分？({h.hFill}/15,L{h.hLap+1}={h.hLap%2===0?"10VP":"15VP"})</div>
              <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                {Array.from({length:max+1},(_,i)=>i).map(n=>(<Sm key={n} onClick={()=>resolveInteract({toHammer:n})}>{n===0?"全て受取":n===max?"全額🔨":n+"G→🔨"}</Sm>))}
              </div>
            </div>);
          })()}

          {sub==="rein_pick"&&(<div style={{display:"flex",flexDirection:"column",gap:6}}><div style={{fontSize:11,opacity:.8}}>どの強化から？</div>{reinQ.map((c,i)=>(<B key={i} onClick={()=>pickRein(i)}>{c.nm}</B>))}</div>)}
          {sub==="rein_elder"&&(<div style={{display:"flex",flexDirection:"column",gap:6}}><div style={{fontSize:11}}>🧙長老:3G→4VP？({h.gold}G)</div><div style={{display:"flex",gap:6}}><B onClick={()=>elderChoice(true)} disabled={h.gold<3}>交換</B><B onClick={()=>elderChoice(false)} sec>スキップ</B></div></div>)}
          {sub==="rein_guardian_owl"&&(<div style={{display:"flex",flexDirection:"column",gap:6}}><div style={{fontSize:11}}>🦉フクロウ:+1？</div><div style={{display:"flex",gap:6}}><B onClick={()=>owlChoice("gold")}>💰+1G</B><B onClick={()=>owlChoice("sun")}>☀+1☀</B><B onClick={()=>owlChoice("moon")}>🌙+1🌙</B></div></div>)}
          {sub==="rein_hind"&&(<div style={{display:"flex",flexDirection:"column",gap:6}}><div style={{fontSize:11}}>🦌牝鹿:どちらを追加ロール？</div><div style={{display:"flex",gap:6}}><B onClick={()=>hindChoice(1)}>🎲光</B><B onClick={()=>hindChoice(2)}>🎲闇</B></div></div>)}

          {sub==="action"&&(<div style={{display:"flex",flexDirection:"column",gap:6}}>
            <div style={{fontSize:11,opacity:.7}}>A)鍛造</div><B onClick={enterForge} disabled={!gs.sanc.some(p=>p.qty>0&&h.gold>=p.cost)}>🔨鍛造モード</B>
            <div style={{fontSize:11,opacity:.7,marginTop:4}}>B)英雄の偉業</div>
            <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>{gs.cards.filter(c=>c.qty>0).map(c=>(<Sm key={c.cid} disabled={!canPay(h,c.cost)} onClick={()=>buyCard(c.cid)} title={c.desc+"(📍"+PORTAL_NAMES[c.portal]+")"}>{c.nm}({costS(c.cost)}/{c.vp}VP)×{c.qty}</Sm>))}</div>
            <B onClick={passTurn} sec>パス</B>
          </div>)}

          {sub==="forging"&&(<div style={{display:"flex",flexDirection:"column",gap:6}}>{bought.length>0&&<div style={{fontSize:11,color:C.vp}}>✓{bought.length}個</div>}<div style={{display:"flex",gap:3,flexWrap:"wrap"}}>{gs.sanc.filter(p=>p.qty>0).map(pool=>{const done=bought.includes(pool.pid);return(<Sm key={pool.pid} disabled={done||h.gold<pool.cost} onClick={()=>buyPool(pool.pid)}>{pool.face.lb}({pool.cost}G)×{pool.qty}{done?" ✓":""}</Sm>);})}</div><B onClick={finishForge} sec={!bought.length}>{bought.length?"🔨完了":"←戻る"}</B></div>)}
          {sub==="forgePlace"&&(<div style={{fontSize:11}}><span style={{padding:"2px 6px",background:C.gold+"15",borderRadius:4}}>新面:[{pending?.lb}]</span> ↑交換する面をクリック</div>)}
          {sub==="sphinx_choose"&&(<div style={{display:"flex",flexDirection:"column",gap:6}}><div style={{fontSize:11}}>🦁どちらを4回？</div><div style={{display:"flex",gap:6}}><B onClick={()=>sphinxStart(1)}>🎲光</B><B onClick={()=>sphinxStart(2)}>🎲闇</B></div></div>)}
          {sub==="extraPrompt"&&(<div style={{display:"flex",flexDirection:"column",gap:6}}><B onClick={doExtra}>⚡追加(-2☀)</B><B onClick={skipExtra} sec>スキップ</B></div>)}
          {sub==="aiTurn"&&<B onClick={doAiTurn}>🤖AIターン</B>}
          {phase==="gameOver"&&(()=>{
            const wins=pvpHistory.filter(r=>r.result==='human').length;
            const losses=pvpHistory.filter(r=>r.result==='ai').length;
            const draws=pvpHistory.filter(r=>r.result==='draw').length;
            const total=pvpHistory.length;
            return(<div style={{textAlign:"center"}}>
              <div style={{fontSize:22,marginBottom:6}}>{h.vp>a.vp?"🎉勝利！":h.vp<a.vp?"😈敗北":"🤝引分"}</div>
              <div style={{fontSize:15,marginBottom:10}}>{h.vp}VP vs {a.vp}VP</div>
              <div style={{fontSize:11,opacity:.75,marginBottom:10,background:"rgba(255,255,255,.06)",borderRadius:6,padding:"5px 10px"}}>
                📊対AI通算 {wins}勝 {losses}敗 {draws}分{total>0?" (勝率"+Math.round(wins/total*100)+"%)":""}
              </div>
              <div style={{fontSize:10,opacity:.6,marginBottom:8}}>
                {h.vp<a.vp?"⚡ゲーム中の経験でAIの重みを自動微調整しました":"✅重み記録済み"}
              </div>
              {learnState===null&&<div style={{marginBottom:6}}><Sm onClick={doPostGameLearn}>🧠自己対戦でさらにAIを強化</Sm></div>}
              {learnState==='learning'&&<div style={{fontSize:11,opacity:.7,marginBottom:6}}>⏳自己対戦で強化中...</div>}
              {learnState==='done'&&<div style={{fontSize:11,color:"#4caf50",marginBottom:6}}>✅強化完了！重みを保存しました</div>}
              <B onClick={()=>{setLearnState(null);featAccumRef.current={count:0,sums:{}};start();}}>🔄もう一度</B>
            </div>);
          })()}
        </div>
        <div ref={lr} style={{background:"rgba(0,0,0,.3)",borderRadius:10,padding:10,maxHeight:260,overflowY:"auto",fontSize:11,lineHeight:1.5}}><div style={{fontSize:12,fontWeight:700,marginBottom:4,opacity:.5}}>📋ログ</div>{log.map((l,i)=><div key={i} style={{whiteSpace:"pre-wrap",opacity:.8,borderBottom:"1px solid rgba(255,255,255,.04)",paddingBottom:3,marginBottom:3}}>{l}</div>)}</div>
      </div>
    </div>
  </div>);
}
