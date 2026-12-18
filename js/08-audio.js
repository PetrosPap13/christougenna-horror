function initAudio(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();if(mMute)AC.suspend();const o=AC.createOscillator(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();o.type="triangle";o.frequency.value=46;g.gain.value=.008;l.frequency.value=.12;lg.gain.value=.005;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(AC.destination);o.start();l.start();mg=AC.createGain();mg.gain.value=0;const cp=AC.createDynamicsCompressor();mg.connect(cp);cp.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate*.3|0,AC.sampleRate);const nd=NB.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1}catch(e){AC=null}}
function snd(f,d,type,v,sl){if(!AC||!(v>.01))return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+sl),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)}
function noise(d,v){if(!AC||!(v>.01))return;const n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const sr=AC.createBufferSource(),g=AC.createGain();sr.buffer=b;g.gain.value=v;sr.connect(g);g.connect(AC.destination);sr.start()}
function screamSnd(big){noise(big?1.2:.5,big?.7:.45);snd(900,big?1.1:.45,"sawtooth",big?.55:.4,-600);snd(1400,big?.9:.35,"square",.3,-1000);snd(70,big?1:.4,"sawtooth",.5,-30)}
function drawFace(g,W,H,t,big,kind){
  g.setTransform(1,0,0,1,0,0);
  g.fillStyle=(big&&Math.random()<.1)?"#ffffff":"#050000";g.fillRect(0,0,W,H);
  const grow=Math.min(1,t/(big?.16:.25)),e=1-Math.pow(1-grow,3);
  const R=Math.min(W,H)*(.2+.32*e)*(1+(big&&t>.16?Math.sin(t*60)*.03:0));
  const sh=t>.1?1:0,sx=(Math.random()-.5)*(big?.04:.02)*W*sh,sy=(Math.random()-.5)*(big?.04:.02)*H*sh;
  g.translate(W/2+sx,H*.52+sy);
  const gr=g.createRadialGradient(0,0,R*.2,0,0,R*1.8);gr.addColorStop(0,"rgba(180,0,0,.75)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(-W,-H,W*2,H*2);
  const elf=kind===1;
  g.fillStyle=elf?"#1f7a3a":"#b01020";g.beginPath();g.moveTo(-R*.95,-R*.55);g.quadraticCurveTo(-R*.6,-R*1.7,R*.25,-R*1.55);g.quadraticCurveTo(R*.9,-R*1.4,R*.95,-R*.55);g.closePath();g.fill();
  g.fillStyle=elf?"#d4af37":"#f2f2f2";g.beginPath();g.arc(R*.28,-R*1.58,R*.17,0,6.3);g.fill();
  if(!elf){g.fillStyle="#f2f2f2";g.beginPath();g.ellipse(0,-R*.55,R*1.02,R*.2,0,0,6.3);g.fill()}
  g.fillStyle=elf?"#d8c8a8":"#d9c8c0";g.beginPath();g.ellipse(0,0,R*.82,R*.95,0,0,6.3);g.fill();
  if(!elf){g.fillStyle="#f4f4f4";g.beginPath();g.moveTo(-R*.85,R*.05);g.quadraticCurveTo(-R*1.1,R*1.3,0,R*1.45);g.quadraticCurveTo(R*1.1,R*1.3,R*.85,R*.05);g.quadraticCurveTo(R*.5,R*.35,0,R*.3);g.quadraticCurveTo(-R*.5,R*.35,-R*.85,R*.05);g.fill()}
  for(const sd of [-1,1]){g.fillStyle="#000";g.beginPath();g.ellipse(sd*R*.34,-R*.18,R*.2,R*.15,sd*.2,0,6.3);g.fill();
    g.fillStyle="#ff2020";g.beginPath();g.arc(sd*R*.34+(Math.random()-.5)*R*.02,-R*.18,R*.05,0,6.3);g.fill();
    g.strokeStyle="#f4f4f4";g.lineWidth=R*.1;g.beginPath();g.moveTo(sd*R*.62,-R*.5);g.lineTo(sd*R*.12,-R*.33);g.stroke()}
  g.fillStyle="#b02020";g.beginPath();g.arc(0,R*.08,R*.13,0,6.3);g.fill();
  const open=big?(.55+.25*Math.abs(Math.sin(t*40))):.6;
  g.fillStyle="#000";g.beginPath();g.ellipse(0,R*.55,R*.5,R*.28*open+R*.05,0,0,6.3);g.fill();
  g.fillStyle="#f4f4f4";for(let i=-4;i<=4;i++){g.beginPath();g.moveTo(i*R*.1-R*.05,R*.55-R*.2*open);g.lineTo(i*R*.1,R*.55-R*.2*open+R*.12);g.lineTo(i*R*.1+R*.05,R*.55-R*.2*open);g.fill()}
  g.setTransform(1,0,0,1,0,0);const v=g.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,H*.9);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.85)");g.fillStyle=v;g.fillRect(0,0,W,H);
}
let scareId=0;
function scare(big,cb,kind){
  if(!big&&state!=="play")return;
  const id=++scareId,cv=$("scare"),g=cv.getContext("2d");
  cv.width=innerWidth;cv.height=innerHeight;cv.style.display="block";
  screamSnd(big);
  const t0=performance.now(),dur=big?1900:480;
  const f=()=>{if(id!==scareId)return;const t=(performance.now()-t0)/dur;
    if(t>=1){cv.style.display="none";if(cb)cb();return}
    drawFace(g,cv.width,cv.height,t,big,kind||0);requestAnimationFrame(f)};
  f();
}
function maybeScare(pr,kind){if(state!=="play"||scareCd>0||Math.random()>pr)return;scareCd=8;scare(false,null,kind)}
// ---- μουσική τρόμου (παράγεται από κώδικα): ασύμφωνα συγχορδίες, βαθύς παλμός, στρίγκλες, μεταλλικά χτυπήματα
let mg=null,mNext=0,mStep=0,mInt=.5,mVol=0,mMute=false,mTimer=null,NB=null,DS=null;
const NF=n=>440*Math.pow(2,(n-69)/12);
const MC=[[45,46,52,57],[46,49,53,58],[45,48,52,57],[39,45,51,57],[45,46,52,57],[43,46,50,55],[41,45,48,53],[40,44,47,52]];
const MR=[33,34,33,27,33,31,29,28];
const MOT=[[[0,69,6],[6,68,10]],[[0,70,6],[6,69,10]],[[0,72,4],[4,71,4],[8,69,8]],[[0,63,8],[8,64,8]],[[0,69,6],[6,68,10]],[[0,67,8],[8,70,8]],[[0,65,8],[8,64,8]],[[0,68,16]]];
function getDS(){if(!DS){DS=AC.createWaveShaper();const c=new Float32Array(256);for(let i=0;i<256;i++){const x=i*2/255-1;c[i]=Math.tanh(x*6)}DS.curve=c;DS.connect(mg)}return DS}
function tone(f,t,d,type,v,o){o=o||{};const os=AC.createOscillator(),g=AC.createGain();os.type=type;os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);if(o.det)os.detune.value=o.det;
  if(o.lp){const fl=AC.createBiquadFilter();fl.type="lowpass";fl.frequency.value=o.lp;os.connect(fl);fl.connect(g)}else os.connect(g);
  if(o.vib){const lf=AC.createOscillator(),lg=AC.createGain();lf.frequency.value=o.vib;lg.gain.value=o.vd||f*.02;lf.connect(lg);lg.connect(os.frequency);lf.start(t);lf.stop(t+d+.1)}
  const a=o.att||.01;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);
  if(o.sus){g.gain.setValueAtTime(v,t+Math.max(a,d-.2));g.gain.linearRampToValueAtTime(0,t+d)}else g.gain.exponentialRampToValueAtTime(.0005,t+d);
  g.connect(o.dest||mg);os.start(t);os.stop(t+d+.05)}
function nz(t,d,v,type,freq,q){const sr=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();sr.buffer=NB;f.type=type;f.frequency.value=freq;f.Q.value=q||1;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);sr.connect(f);f.connect(g);g.connect(mg);sr.start(t);sr.stop(t+d)}
function riser(t,d){const sr=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();sr.buffer=NB;sr.loop=true;f.type="bandpass";f.Q.value=3;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(7000,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+d);g.gain.linearRampToValueAtTime(0,t+d+.05);sr.connect(f);f.connect(g);g.connect(mg);sr.start(t);sr.stop(t+d+.1)}
function boom(t,v){tone(95,t,.4,"sine",v,{to:34});nz(t,.08,v*.35,"lowpass",300)}
function mPlay(n,t){
  const b=Math.floor(n/16)%8,s=n%16,ch=MC[b],r=MR[b],I=mInt,sd=60/(66+84*I)/4;
  if(s===0){ch.forEach((m,i)=>tone(NF(m),t,sd*16,"sawtooth",.011,{lp:300,att:1.2,sus:1,det:i*6-9}));tone(NF(r),t,sd*16,"sine",.03,{att:.6,sus:1})}
  if(I>.2){if(s===0)boom(t,.9);if(s===3)boom(t,.5);if(I>.55&&s%4===0&&s!==0)boom(t,.45)}
  if(I>.4){const o=I>.75?s%2===0:[0,2,3,6,8,10,11,14].includes(s);if(o)tone(NF(r+12),t,sd*1.4,"sawtooth",.17,{dest:getDS(),lp:320,to:NF(r+12)*.97})}
  if(I>.35&&(s===6||s===14))nz(t,.55,.08+.08*I,"bandpass",3300,8);
  if(I>.55&&(s===4||s===12)){nz(t,.18,.34,"highpass",1800);tone(210,t,.12,"triangle",.3,{to:85})}
  if(I>.9&&s%2===1)nz(t,.06,.1,"highpass",3000);
  if(I>.6&&s===8&&b%2===1)riser(t,sd*8);
  if(I>.45&&b%2===0&&s===(b*5+3)%16&&Math.random()<.7){const f0=1900+Math.random()*900;tone(f0,t,.9,"sawtooth",.05+.035*I,{lp:5000,to:f0*1.08,vib:6.5,vd:f0*.015,att:.08})}
  if(I>.8&&(s===3||s===11)){tone(NF(ch[0]+24),t,.18,"sawtooth",.11,{lp:2500});tone(NF(ch[0]+30),t,.18,"sawtooth",.1,{lp:2500})}
  if(I>.25)for(const q of MOT[b])if(q[0]===s){const fr=NF(q[1]),d=sd*q[2];tone(fr,t,d,"sine",.075+.05*I,{vib:5.5,vd:fr*.02,att:.2,sus:1});tone(fr,t,d,"sine",.045,{vib:4.7,vd:fr*.025,att:.3,sus:1,det:22})}
  if((s===5||s===13)&&Math.random()<.25*(1-I)){tone(140,t,.9,"sawtooth",.03,{lp:500,to:70})}
  if(s===9&&Math.random()<.18*(1.2-I))nz(t,.7,.03,"bandpass",2200,2);
  return sd;
}
function mTick(){if(!AC||!mg)return;if(mNext<AC.currentTime-.3)mNext=AC.currentTime+.05;while(mNext<AC.currentTime+.25){const sd=mPlay(mStep,mNext);mNext+=sd;mStep++}}
function startMusic(){if(!AC||!mg)return;mStep=0;mNext=AC.currentTime+.1;mVol=0;if(!mTimer)mTimer=setInterval(mTick,40)}
function musicUpdate(dt){if(!AC||!mg)return;const play=state==="play",tI=!play?.2:(st==="chase"?1:(seen>.35?.75:(cPipe?.4:(lvl==="up"?.4:.55))));mInt+=(tI-mInt)*Math.min(1,dt*.8);const tv=(play&&!mMute&&!(hush>0))?.62:0;mVol+=(tv-mVol)*Math.min(1,dt*1.5);mg.gain.value=mVol}
$("mus").onclick=()=>{mMute=!mMute;$("mus").textContent=mMute?"✕":"♪";$("mus").style.opacity=mMute?.6:1;if(mMute){stopSpeech();try{if(AC)AC.suspend()}catch(e){}}else{try{if(AC)AC.resume()}catch(e){}}};
