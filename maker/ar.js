/* AR-opdracht voor eigen spellen: een voorwerp zweeft in het camerabeeld.
   Een stap met st.ar = {o:'🗝️', tx:'aanwijzing', img:'data:…'?, dir:graden?, fig:true?, g:{tx,q}?, x:{tx,q}?} krijgt een knop "Open de AR-camera".
   fig: vrijstaande figuur (transparante achtergrond) zonder rond kader. g/x: tekst per niveau.
   De spelers draaien rond tot ze het voorwerp zien en tikken erop: dan verschijnt de aanwijzing.
   Zonder camera of bewegingssensor: het scènebeeld van de post (of een getekende achtergrond), en vegen om rond te kijken. */
(()=>{
 const T=window.__TOUR;if(!T)return;
 const KEY='cityescape-'+T.id,ARK=KEY+'-ar';
 const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const st=()=>{try{const S=JSON.parse(localStorage.getItem(KEY));if(!S||S.phase!=='room')return null;const r=T.rooms[S.i];const s=r&&r.steps[S.step];return s&&s.ar?{s,k:S.i+'-'+S.step,a:Object.assign({},s.ar,s.ar[S.lvl]||{})}:null}catch(e){return null}};
 const t0=()=>{try{return (JSON.parse(localStorage.getItem(KEY))||{}).t0||0}catch(e){return 0}};
 const seen=()=>{try{const v=JSON.parse(localStorage.getItem(ARK))||{};return v.t0===t0()?v:{t0:t0()}}catch(e){return {t0:t0()}}};
 const mark=k=>{const v=seen();v[k]=1;try{localStorage.setItem(ARK,JSON.stringify(v))}catch(e){}};
 const css=document.createElement('style');css.textContent=`
 .arbox{margin:12px 0;padding:12px 14px;border-radius:12px;border:2px dashed var(--brass);background:rgba(217,164,65,.08)}
 .arbox p{margin:0 0 8px}.arbox .found{font:800 24px 'Barlow Condensed',sans-serif;color:var(--glow);margin:4px 0 0}
 #ar{position:fixed;inset:0;z-index:50;background:#0a1a1f;overflow:hidden;touch-action:none;display:none}
 #ar.on{display:block}
 #ar .bg.foto{background-size:auto 100%;background-repeat:repeat-x;background-position:50% 0}#ar .bg.foto::after{display:none}
 #ar video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
 #ar .bg{position:absolute;inset:0;background:linear-gradient(180deg,#5d9fc4 0%,#a9d3e6 45%,#6d8a62 46%,#3f5a3a 100%)}
 #ar .bg::after{content:"";position:absolute;left:0;right:0;top:30%;height:16%;background:repeating-linear-gradient(90deg,#4a5a62 0 40px,#56666e 40px 70px,#3f4f57 70px 120px);opacity:.8;clip-path:polygon(0 60%,5% 20%,9% 60%,14% 0,20% 60%,30% 30%,38% 60%,45% 10%,52% 60%,60% 25%,70% 60%,76% 5%,82% 60%,90% 35%,100% 60%,100% 100%,0 100%)}
 #ar .obj{position:absolute;left:0;top:0;width:150px;height:150px;margin:-75px 0 0 -75px;border:0;padding:0;background:radial-gradient(circle,rgba(255,211,107,.55),rgba(255,211,107,0) 68%);border-radius:50%;cursor:pointer;display:grid;place-items:center;will-change:transform}
 #ar .obj span{font-size:84px;line-height:1;filter:drop-shadow(0 6px 10px rgba(0,0,0,.45));animation:arbob 2.4s ease-in-out infinite}
 #ar .obj img{width:110px;height:110px;object-fit:cover;border-radius:50%;border:4px solid #ffd36b;animation:arbob 2.4s ease-in-out infinite}
 #ar .obj.fig{width:200px;height:200px;margin:-100px 0 0 -100px;background:radial-gradient(circle,rgba(255,211,107,.35),rgba(255,211,107,0) 70%)}
 #ar .obj.fig img{width:180px;height:180px;object-fit:contain;border:0;border-radius:0;filter:drop-shadow(0 8px 12px rgba(0,0,0,.5))}
 @keyframes arbob{50%{transform:translateY(-12px) rotate(6deg)}}
 #ar .top{position:absolute;left:0;right:0;top:0;padding:calc(12px + env(safe-area-inset-top)) 14px 12px;background:linear-gradient(rgba(0,0,0,.65),transparent);color:#fff;display:flex;gap:10px;align-items:flex-start;justify-content:space-between;font-weight:700}
 #ar .top p{margin:0;text-shadow:0 1px 4px #000}
 #ar .hint{position:absolute;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(10,26,31,.85);color:#fff;border-radius:999px;padding:8px 16px;font-weight:700;white-space:nowrap}
 #ar .pijl{position:absolute;top:50%;font:800 44px sans-serif;color:#ffd36b;text-shadow:0 2px 8px #000;transform:translateY(-50%)}
 #ar .card2{position:absolute;left:16px;right:16px;bottom:calc(24px + env(safe-area-inset-bottom));background:var(--card);color:var(--ink);border:2px solid var(--brass);border-radius:16px;padding:16px;display:none}
 #ar .card2.on{display:block}#ar .card2 p{margin:0 0 10px;font-size:18px}
 @media (prefers-reduced-motion:reduce){#ar .obj span,#ar .obj img{animation:none}}`;
 document.head.appendChild(css);
 const ov=document.createElement('div');ov.id='ar';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','AR-camera');
 ov.innerHTML='<div class="bg"></div><video playsinline muted autoplay></video><button type="button" class="obj" aria-label="Het voorwerp"></button><span class="pijl" aria-hidden="true"></span><div class="top"><p id="artxt"></p><button type="button" class="btn alt" data-ar="x" style="background:rgba(10,26,31,.8);color:#fff;min-height:40px;padding:4px 14px">Sluiten</button></div><div class="hint" id="arhint"></div><div class="card2" id="arcard"></div>';
 document.body.appendChild(ov);
 const vid=ov.querySelector('video'),obj=ov.querySelector('.obj'),pijl=ov.querySelector('.pijl');
 let bgf=null,stream=null,head=null,h0=null,pitch=80,virt=0,target=0,raf=0,cur=null,drag=null,sensor=false;
 const onOri=e=>{const h=e.webkitCompassHeading!=null?e.webkitCompassHeading:e.alpha!=null?(360-e.alpha)%360:null;if(h==null)return;sensor=true;head=h;if(e.beta!=null)pitch=e.beta};
 const diff=(a,b)=>((a-b+540)%360)-180;
 const loop=()=>{const W=innerWidth,H=innerHeight,fov=60;
  const h=sensor&&head!=null?(h0==null?(h0=head):0,head-h0):virt;
  const d=diff(target,h);const x=W/2+d*(W/fov),y=H*.48+(sensor?(80-pitch)*(H/70):0);
  obj.style.transform=`translate(${x}px,${y}px)`;if(!sensor&&bgf)bgf.style.backgroundPositionX=(W/2-h*(W/fov))+'px';const zicht=Math.abs(d)<fov/2+10;
  pijl.textContent=zicht?'':d>0?'›':'‹';pijl.style.left=d>0?'':'12px';pijl.style.right=d>0?'12px':'';
  document.getElementById('arhint').textContent=zicht?'Tik op het voorwerp':sensor?'Draai rond met je gsm':'Veeg om rond te kijken';
  raf=requestAnimationFrame(loop)};
 const open=async c=>{cur=c;const a=c.a;h0=null;head=null;sensor=false;virt=0;
  target=a.dir!=null?Number(a.dir):[110,-120,160,-80,200][(c.k.length+c.k.charCodeAt(0))%5];
  obj.classList.toggle('fig',!!(a.fig&&a.img));obj.innerHTML=a.img&&/^data:image\/(jpeg|png|webp);base64,/.test(a.img)?`<img src="${a.img}" alt="">`:`<span>${esc(a.o||'🗝️')}</span>`;
  const bg=ov.querySelector('.bg'),rm=T.rooms[+c.k.split('-')[0]],si=T.sceneImg&&rm&&T.sceneImg[rm.scene];let im=si&&(typeof si==='object'?si[document.documentElement.classList.contains('dag')?'dag':'avond']||si.dag||si.avond:si);
  bg.classList.toggle('foto',!!im);bgf=im?bg:null;bg.style.backgroundImage=im?`url("${im}")`:'';
  document.getElementById('artxt').textContent=a.q||'Kijk rond. Ergens zweeft iets.';
  document.getElementById('arcard').classList.remove('on');ov.classList.add('on');document.body.style.overflow='hidden';
  try{const D=window.DeviceOrientationEvent;if(D&&D.requestPermission)await D.requestPermission().catch(()=>{})}catch(e){}
  addEventListener('deviceorientation',onOri);
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});vid.srcObject=stream;vid.style.display='block'}catch(e){vid.style.display='none'}
  cancelAnimationFrame(raf);loop();ov.querySelector('[data-ar=x]').focus()};
 const close=()=>{ov.classList.remove('on');document.body.style.overflow='';cancelAnimationFrame(raf);removeEventListener('deviceorientation',onOri);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}vid.srcObject=null;const ob=document.querySelector("#app .arbox");if(ob)ob.remove();deco()};
 ov.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag={x:e.clientX,v:virt}});
 ov.addEventListener('pointermove',e=>{if(!drag||sensor)return;virt=drag.v-(e.clientX-drag.x)*60/innerWidth});
 ov.addEventListener('pointerup',()=>{drag=null});
 obj.addEventListener('click',()=>{if(!cur)return;mark(cur.k);const c=document.getElementById('arcard');c.innerHTML=`<p><b>Gevonden!</b></p><p>${esc(cur.a.tx||'')}</p><button type="button" class="btn" data-ar="x">Terug naar de opdracht</button>`;c.classList.add('on');c.querySelector('button').focus()});
 ov.addEventListener('click',e=>{if(e.target.closest('[data-ar=x]'))close()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&ov.classList.contains('on'))close()});
 /* knop in de opdracht */
 const deco=()=>{const c=st(),card=document.querySelector('#app .card.cur');if(!c||!card||card.querySelector('.arbox'))return;
  const g=seen()[c.k];const box=document.createElement('div');box.className='arbox';
  box.innerHTML=`<p>${g?'Jullie vonden het voorwerp. Aanwijzing vergeten? Kijk nog eens door de camera.':'Hier zweeft iets dat je alleen door de camera ziet. Open de AR-camera en draai rond.'}</p><button type="button" class="btn gold" data-aropen>${g?'Nog eens kijken':'Open de AR-camera'}</button>`;
  const fb=card.querySelector('#fAns,.padlock,.opts')||card.querySelector('#fb');card.insertBefore(box,fb);box.querySelector('[data-aropen]').onclick=()=>open(c)};
 new MutationObserver(deco).observe(document.getElementById('app'),{childList:true});
 deco();
})();
