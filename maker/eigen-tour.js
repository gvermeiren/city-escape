/* ===== Tocht: Eigen city escape (gemaakt met de maker) =====
   @title: Eigen city escape
   @search: Een city escape die iemand zelf maakte met de City Escape-maker: wandel langs de posten op de kaart, lees het verhaal en kraak op elke plek het slot.
*/
/* Deze tour leest het spel uit de link (#spel=…, lz-string) of uit het JSON-blok met id eigen-data (download).
   Het spel is een klein JSON-object dat maker.html schrijft:
   {v:1,t:titel,w:plaats,s:personage,i:startbrief,o:eindtekst,dt:eindtitel,img:startfoto?,
    p:[{n:naam,la,lo,r:route,te:teaser,st:verhaal,sc:tekening,img:foto?,ty:'vraag'|'cijfers'|'letters'|'keuze'|'kijk',
        q:vraag,a:antwoord,al:'ook goed, gescheiden door komma',op:['optie',…],h:['hint','hint'],rw:na het oplossen,
        x:{q,a,al,op,h}?  (moeilijkere versie voor Expert)}]}
   De laatste post is de finale. */
/*@@LZ@@*/
const BASIS={id:'eigen',title:'Eigen city escape'};
const EIGEN=(()=>{
 let d=null;
 const m=location.hash.match(/[#&]spel=([^&]+)/);
 try{if(m)d=JSON.parse(LZString.decompressFromEncodedURIComponent(m[1]))}catch(e){d=null}
 if(!d){const el=document.getElementById('eigen-data');try{if(el)d=JSON.parse(el.textContent)}catch(e){d=null}}
 if(!d||!Array.isArray(d.p)||d.p.length<2){
  document.body.innerHTML='<main style="max-width:560px;margin:40px auto;padding:0 16px;font:18px/1.5 Barlow,system-ui,sans-serif"><h1 style="font-family:\'Barlow Condensed\',sans-serif">Geen spel gevonden</h1><p>Deze link bevat geen (volledig) spel. Misschien werd hij afgeknipt bij het kopiëren. Vraag de maker om de link opnieuw te sturen, of maak zelf een spel.</p><p><a class="btn" href="https://gvermeiren.github.io/city-escape/maker.html" style="color:inherit">Naar de maker</a></p></main>';
  throw new Error('Geen spel in de link');
 }
 return d;
})();
const EIGEN_TOUR=(D=>{
 const str=v=>typeof v==='string'?v.trim():'';
 const lines=v=>str(v).split(/\n\s*\n|\n/).map(s=>s.trim()).filter(Boolean);
 const foto=v=>typeof v==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)?v:'';
 const num=v=>{const n=Number(v);return isFinite(n)?n:null};
 const SC=['stad','plein','kerk','park','water','bos','dorp','kasteel','molen','haven'];
 /* id volgt uit de inhoud, zodat elk spel zijn eigen voortgang heeft */
 let h=2166136261;const js=JSON.stringify([D.t,D.w,D.p.map(p=>[p.n,p.la,p.lo,p.a,p.ty])]);
 for(let i=0;i<js.length;i++){h^=js.charCodeAt(i);h=Math.imul(h,16777619)}
 const id='eigen-'+(h>>>0).toString(36);
 const expert=D.p.some(p=>p.x&&(str(p.x.q)||str(p.x.a)||(p.x.op||[]).length));
 const step=(p,fin)=>{
  const one=o=>{
   const ty=o.ty;const q=str(o.q);const a=str(o.a);
   const hints=(o.h||[]).map(str).filter(Boolean).slice(0,2);
   let s;
   if(ty==='cijfers'||ty==='letters'){
    const ans=(ty==='cijfers'?a.replace(/\D/g,''):a.toUpperCase().normalize('NFD').replace(/[^A-Z]/g,'')).slice(0,6);
    s={type:'lock',dials:ty==='cijfers'?'d':'a',ans};
    hints.push('De code is '+ans+'.');
   }else if(ty==='keuze'){
    const op=(o.op||[]).map(str).filter(Boolean);const k=Math.max(0,Math.min(op.length-1,Number(o.a)||0));
    s={type:'kies',opts:op,ans:k,okMsg:'Juist!',wrongMsg:'Dat is het niet. Probeer opnieuw.'};
    hints.push('Het juiste antwoord is: '+(op[k]||'')+'.');
   }else if(ty==='kijk'){
    s={type:'kijk',ans:[],guess:a||'open vraag'};
    if(!hints.length)hints.push('Kijk goed rond op deze plek.');
    hints.push(a?'Wij zagen: '+a+'.':'Elk antwoord is goed. Vertel wat jullie zien.');
   }else{
    const al=str(o.al).split(/[,;]|\bof\b/).map(s=>s.trim()).filter(Boolean);
    s={type:'text',ans:[a].concat(al).filter(Boolean)};
    hints.push('Het antwoord is: '+a+'.');
   }
   while(hints.length<3)hints.unshift(hints.length?'Lees de vraag nog eens rustig.':'Lees het verhaal van deze plek opnieuw.');
   s.text=q;s.hints=hints.slice(-3);
   return s;
  };
  const g=one(p);
  const st={title:str(p.tt)||(fin?'De laatste opdracht':'De opdracht'),type:g.type};
  const x=p.x&&(str(p.x.q)||str(p.x.a)||(p.x.op||[]).length)?one(Object.assign({},p,{q:str(p.x.q)||p.q,a:str(p.x.a)?p.x.a:p.a,al:str(p.x.a)?p.x.al:p.al,op:(p.x.op||[]).length?p.x.op:p.op,h:(p.x.h||[]).some(str)?p.x.h:p.h})):g;
  if(x===g)Object.assign(st,g);else{const{type,...gg}=g;const{type:t2,...xx}=x;st.g=gg;st.x=xx;if(t2!==type)st.x.type=t2}
  return st;
 };
 const sceneImg={},items={brief:{n:'Brief van '+(str(D.s)||'de maker'),ico:'brief',letter:true}};
 if(foto(D.img))sceneImg.start=foto(D.img);
 const N=D.p.length;
 const rooms=D.p.map((p,i)=>{
  const fin=i===N-1;let sc=SC.includes(p.sc)?p.sc:'stad';
  if(foto(p.img)){sceneImg['foto'+i]=foto(p.img);sc='foto'+i}
  const r={name:str(p.n)||(fin?'Finale':'Post '+(i+1)),scene:sc,lat:num(p.la),lon:num(p.lo),
   teaser:str(p.te),route:str(p.r)||'Volg de kaart en het kompas naar de rode cirkel.',
   story:lines(p.st),steps:[step(p,fin)],reward:lines(p.rw)};
  if(r.lat==null||r.lon==null){delete r.lat;delete r.lon}
  if(fin){r.final=true;r.doneLabel='Gelukt'}
  return r;
 });
 const posten=N-1;
 return {id,radius:Math.max(25,Math.min(120,Number(D.rad)||50)),
  title:str(D.t)||'Mijn city escape',town:str(D.w)||'Ergens in Vlaanderen',sender:str(D.s)||'de maker',
  intro:lines(D.i).length?lines(D.i):['Welkom bij dit spel. Volg de kaart naar de eerste post en los onderweg de opdrachten op.'],
  meta:posten+' '+(posten===1?'plek':'plekken')+' + finale · zelfgemaakt spel · hints kosten punten',
  doneTitle:str(D.dt)||'Missie volbracht',doneScene:'start',
  outro:lines(D.o).length?lines(D.o):['Proficiat, jullie hebben alle opdrachten opgelost!'],
  text:{teamHint:'bv. De Speurneuzen',startAlt:str(D.t),safety:'kijk niet op je scherm terwijl je oversteekt en blijf bij elkaar.'},
  items,recipes:[],start:['brief'],rooms,sceneImg,expert,
  scenes:{
   start:`${SKY}<path d="M0 150h400v70H0z" fill="#0b1b21"/><path d="M20 150v-40h24v-14l12-12 12 12v14h20v40zM110 150V92l18-20 18 20v58zM160 150v-50h40v50zM214 150V60l8-22 8 22v90zM244 150v-44h46v44zM300 150v-62l20-16 20 16v62zM350 150v-38h40v38z" fill="#0b1b21"/>${win([[30,118],[64,120],[120,100],[128,112],[170,110],[186,122],[218,80],[218,104],[256,116],[274,124],[310,100],[326,114],[362,122]])}${lamp(96,150)}${lamp(296,150)}`,
   stad:`${SKY}<path d="M0 160h400v60H0z" fill="#0b1b21"/><path d="M10 160V96l16-18 16 18v64zM50 160V110h34v50zM92 160V84l20-22 20 22v76zM142 160v-56h30v56zM180 160V90h12l8-14 8 14h12v70zM228 160v-48h38v48zM274 160V80l14-16 14 16v80zM312 160v-62h36v62zM356 160V100l18-16 18 16v60z" fill="#0b1b21"/>${win([[20,110],[30,126],[60,120],[100,96],[116,112],[150,116],[196,100],[204,120],[240,124],[284,94],[290,112],[322,110],[336,126],[366,116]])}${lamp(136,160)}${lamp(306,160)}`,
   plein:`${SKY}<path d="M0 168h400v52H0z" fill="#0b1b21"/><path d="M0 168V104l18-20 18 20v64zM40 168v-52h40v52zM300 168v-56h44v56zM348 168V96l26-24 26 24v72z" fill="#0b1b21"/><path d="M150 168V70l50-30 50 30v98z" fill="#0b1b21"/><path d="M194 40V14h12v26" fill="#0b1b21"/>${win([[12,116],[56,126],[166,90],[180,110],[214,90],[228,110],[196,130,8,14],[316,124],[364,112]])}<ellipse cx="200" cy="196" rx="40" ry="8" fill="#0a1a20"/><path d="M196 196v-18h8v18" fill="#0a1a20"/>${lamp(110,168)}${lamp(286,168)}`,
   kerk:`${SKY}<path d="M0 172h400v48H0z" fill="#0b1b21"/><path d="M120 172v-70l60-34 60 34v70zM172 68V30l8-18 8 18v38z" fill="#0b1b21"/><path d="M176 30h8M180 22v20" stroke="#0b1b21" stroke-width="3"/><path d="M240 172v-50h70v50zM40 172v-40h60v40z" fill="#0b1b21"/>${win([[150,110,6,20],[176,100,8,26],[206,110,6,20],[176,50,8,10],[260,140],[284,140],[56,146],[80,146]])}${tree(345,172,26)}${tree(20,172,18)}`,
   park:`${SKY}<path d="M0 170q100-14 200 0t200 0v50H0z" fill="#0f2a24"/>${tree(50,170,30)}${tree(120,166,22)}${tree(300,168,34)}${tree(368,172,20)}<path d="M150 196q50-20 120-6" stroke="#2b4a3a" stroke-width="10" fill="none"/><path d="M190 176h40v4h-40zM194 180v8M226 180v8" stroke="#0a1a20" stroke-width="3"/>${lamp(250,168)}${duck(80,200)}`,
   water:`${SKY}<path d="M0 140h400v80H0z" fill="url(#gWater)"/><path d="M0 140V110h30v-16l14-10 14 10v16h40v30zM300 140V96l20-18 20 18v44zM346 140v-34h54v34z" fill="#0b1b21"/>${win([[12,120],[40,104],[74,122],[316,108],[364,120]])}<path d="M120 140q80-50 160 0" stroke="#0b1b21" stroke-width="8" fill="none"/><path d="M110 140h180" stroke="#0b1b21" stroke-width="5"/><g opacity=".3"><path d="M120 140q80 50 160 0" stroke="#0b1b21" stroke-width="8" fill="none"/></g>${reeds(20,200,6)}${duck(220,186)}`,
   bos:`${SKY}<path d="M0 176h400v44H0z" fill="#0f2a24"/>${[[20,176,26],[70,172,34],[130,178,22],[250,174,30],[310,176,26],[370,172,34]].map(t=>tree(...t)).join('')}<path d="M170 220q20-30 30-44q10 14 34 44z" fill="#2b4a3a"/>${tree(200,150,14)}`,
   dorp:`${SKY}<path d="M0 174h400v46H0z" fill="#0f2a24"/><path d="M30 174v-36l30-24 30 24v36zM110 174v-30l24-20 24 20v30zM250 174v-34l28-22 28 22v34zM180 174V96l14-30 14 30v78z" fill="#0b1b21"/>${win([[50,150],[66,150],[126,152],[140,152],[268,150],[286,150],[190,110]])}${tree(220,174,18)}${tree(350,174,28)}${lamp(320,174)}`,
   kasteel:`${SKY}<path d="M0 176h400v44H0z" fill="url(#gWater)"/><path d="M90 176V96h22V84h10v12h14V84h10v12h20v-30h12v-8h8v8h12v30h22V84h10v12h14V84h10v12h22v80z" fill="#0b1b21"/>${win([[110,120],[140,126],[168,90],[196,120,8,14],[224,90],[256,126],[284,120]])}<g opacity=".3" transform="translate(0 352) scale(1 -1)"><path d="M90 176V150h220v26z" fill="#0b1b21"/></g>${tree(40,176,24)}${tree(362,176,22)}`,
   molen:`${SKY}<path d="M0 178h400v42H0z" fill="#0f2a24"/><path d="M180 178l8-80h24l8 80z" fill="#0b1b21"/><path d="M188 98l12-14 12 14z" fill="#0b1b21"/><g stroke="#0b1b21" stroke-width="6"><path d="M200 92l-60-60M200 92l60-60M200 92l-60 60M200 92l60 60"/></g>${win([[196,130,8,12]])}${tree(60,178,24)}${tree(330,178,30)}`,
   haven:`${SKY}<path d="M0 150h400v70H0z" fill="url(#gWater)"/><path d="M0 150v-30h70v30zM300 150V70h8v-8h10v8h6l40 30v50z" fill="#0b1b21"/><path d="M120 120v-70M120 60l60 60M120 80l-30 40" stroke="#0b1b21" stroke-width="4" fill="none"/><path d="M90 170h120l-14 18h-92z" fill="#0b1b21"/><path d="M150 170v-40l30 40" fill="#0b1b21"/>${win([[14,132],[40,132],[316,110],[340,120]])}${lamp(260,150)}`
  }
 };
})(EIGEN);
if(!EIGEN_TOUR.expert)document.documentElement.classList.add('een-niveau');
document.title=EIGEN_TOUR.title+' · City Escape';
const TOUR=EIGEN_TOUR;
