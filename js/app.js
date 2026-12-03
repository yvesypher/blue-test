/* BLUE test app: quiz flow, scoring, result card, type pages, saving and leaderboard.
   Needs js/config.js and js/data.js loaded first. */
   {
    const $=id=>document.getElementById(id);
    const nb=x=>String(x).replace(/-/g,"\u2011"); /* keep hyphenated names on one line */
    const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const shuf=a=>{const b=a.map((_,i)=>i);for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
    
    let st={i:0,ans:Array(N).fill(null),perm:QS.map(q=>shuf(q[2])),ord:shuf(QS),view:"intro"};
    
    function levels(){
      const sum=Array(10).fill(0);
      QS.forEach((q,k)=>{if(q[0]>=0&&st.ans[k]!=null)sum[q[0]]+=q[2][st.ans[k]][1]});
      return sum.map(s=>s<=4?1:s>=8?3:2);
    }
    /* average answer per axis (1 to 3), used for matching so near-ties are rare */
    function means(){
      const sum=Array(10).fill(0),n=Array(10).fill(0);
      QS.forEach((q,k)=>{if(q[0]>=0&&st.ans[k]!=null){sum[q[0]]+=q[2][st.ans[k]][1];n[q[0]]++}});
      return sum.map((s,i)=>n[i]?s/n[i]:2);
    }
    function rawCode(lv){const ch=lv.map((x,i)=>x===2?"~":x===1?AX[i].a:AX[i].b).join("");return ch.slice(0,5)+"-"+ch.slice(5)}
    function match(mv,lv){
      const dist=(t,v,w)=>t.v.reduce((s,x,i)=>s+Math.abs(x-v[i])*(i<5?w:1),0);
      return TYPES.map(t=>{const d=dist(t,mv,2);return{t,d,core:dist(t,mv,2)-dist(t,mv,0),lvd:lv?dist(t,lv,2):0,pct:Math.round((1-d/30)*100)}})
        .sort((a,b)=>a.d-b.d||a.core-b.core||a.lvd-b.lvd);
    }
    const colOf=()=>"var(--brown)"; /* result and sample cards are always brown; type pages use blue */
    function meters(lv,mv){
      const row=(x,i)=>`<div class="mrow"><span class="pl${x===1?" on":""}">${esc(AX[i].an)}</span><div class="trk" aria-label="${esc(AX[i].an)} versus ${esc(AX[i].bn)}: ${["low","middle","high"][x-1]}">${[1,2,3].map(k=>`<i class="${k===x?"on":""}"></i>`).join("")}</div><span class="pr${x===3?" on":""}">${esc(AX[i].bn)}</span></div>`;
      /* with your averages: share of each side, 1 = 100% first side, 3 = 100% second side */
      const prow=(a,i)=>{const pb=Math.round((a-1)/2*100),pa=100-pb;
        return `<div class="mrow"><span class="pl${pa>50?" on":""}">${esc(AX[i].an)} <b>${pa}%</b></span><div class="split" role="img" aria-label="${pa}% ${esc(AX[i].an)}, ${pb}% ${esc(AX[i].bn)}"><i style="width:${pa}%"></i></div><span class="pr${pb>50?" on":""}"><b>${pb}%</b> ${esc(AX[i].bn)}</span></div>`};
      const r=mv?prow:row,v=mv||lv;
      return `<div class="mlabel">Main effects</div>${v.slice(0,5).map((x,i)=>r(x,i)).join("")}<div class="mlabel">Side effects</div>${v.slice(5).map((x,i)=>r(x,i+5)).join("")}`;
    }
    function card(o){
      return `<article class="card" style="--c:${o.c}"><div class="card-top"><h3>${esc(o.name)}</h3></div><div class="card-body"><p class="ml">Most likely to say:</p><p class="quote">“${esc(o.quote)}”</p><p class="desc">${esc(o.desc||"")}</p>${o.note?`<p class="note">${esc(o.note)}</p>`:""}<div class="stats">${o.noMatch?"<span>Typical profile</span>":o.pct!=null?`<span>Match <b>${o.pct}%</b></span>`:"<span>Match <b>hidden</b></span>"}</div>${meters(o.lv,o.mv)}</div></article>`;
    }
    
    {const t=TYPES.find(x=>x.code.startsWith("TFMJC"));$("sampleCard").innerHTML=card({code:t.code.slice(0,5),name:t.name,tag:t.tag,quote:t.quote,desc:t.desc,pct:93,raw:"TFMJC-PHXL~",lv:[1,3,3,3,1,1,1,3,3,2],mv:[1,8/3,3,8/3,4/3,1,4/3,3,8/3,2],c:colOf(t.code)})}
    $("axGrid").innerHTML=AX.map((a,i)=>`<div class="ax"><div class="ax-h"><small>${i<5?"Main effect":"Side effect"}</small></div><b>${esc(a.an)} vs ${esc(a.bn)}</b><p>${esc(a.d)}</p></div>`).join("");
    {
      const groups=[["Bayesian theorists","TB"],["Frequentist theorists","TF"],["Bayesian applied researchers","AB"],["Frequentist applied researchers","AF"]];
      $("typeGroups").innerHTML=`<div class="fgrid">${groups.map(([h,p])=>TYPES.filter(t=>t.code.startsWith(p)).map(t=>`<button type="button" class="flip" data-code="${t.code.slice(0,5)}" style="--c:var(--brown)" aria-label="Open ${esc(t.name)}"><span class="flip-in"><span class="face front"><span class="fc">${esc(nb(t.name))}</span></span><span class="face back"><b>${esc(t.name)}</b><span>${esc(t.tag)}</span><i>“${esc(t.quote)}”</i></span></span></button>`).join("")).join("")}</div>`;
      $("typeGroups").addEventListener("click",e=>{const f=e.target.closest(".flip");if(f)location.hash="type-"+f.dataset.code});
      const spec=(big,name,code,txt,c)=>`<div class="spec" style="--c:${c}"><div class="big">${big}</div><div class="item-h"><span>${name}</span><span>${code}</span></div><p>${txt}</p></div>`;
      $("specials").innerHTML=spec("H₀","Insufficient Evidence","Fallback",`For anyone whose best match is under ${CUT}%. ${esc(H0.tag)}`,"var(--brown)")+spec("?","Hidden type","Secret","Unlocked by one particular answer. You’ll know it when you see it.","var(--blue)");
    }
    
    const HOME=["home1","home2","axesSec","menuSec"];
    function show(v){
      st.view=v;
      HOME.forEach(id=>{$(id).hidden=v==="quiz"||v==="type"||(v==="result"&&(id==="home1"||id==="home2"))});
      $("quiz").hidden=v!=="quiz";$("result").hidden=v!=="result";$("typeView").hidden=v!=="type";
      if(typeof lbReady!=="undefined")$("lbSec").hidden=!lbReady||v==="quiz"||v==="type";
      window.scrollTo(0,0);
    }
    function renderQ(){
      const k0=st.ord[st.i],q=QS[k0];
      $("qCount").textContent=`Question ${st.i+1}/${N}`;
      $("qBar").style.width=(st.i/N*100)+"%";
      $("qText").textContent=q[1];
      $("qOpts").innerHTML=st.perm[k0].map(k=>`<button type="button" class="opt${st.ans[k0]===k?" sel":""}" data-k="${k}">${esc(q[2][k][0])}</button>`).join("");
      $("backBtn").style.visibility=st.i>0?"visible":"hidden";
    }
    let lastCopy="",resMain=null,resM=[],resCtx={};
    /* show one of the closest matches in the result card */
    function viewRun(j){
      if(j<0){$("resCard").innerHTML=card(resMain);[...$("runners").querySelectorAll(".run")].forEach(b=>b.classList.toggle("sel",+b.dataset.j===-1));return}
      const r=resM[j],t=r.t,isMain=resMain&&resMain.name===t.name;
      $("resCard").innerHTML=isMain?card(resMain):card({code:t.code.slice(0,5),name:t.name,quote:t.quote,desc:t.desc,pct:r.pct,...resCtx,c:colOf(t.code),
        note:`Your #${j+1} closest type. Your result is ${nb(resMain.name)}.`});
      [...$("runners").querySelectorAll(".run")].forEach(b=>b.classList.toggle("sel",+b.dataset.j===j));
      if(innerWidth<820)$("resCard").scrollIntoView({behavior:"smooth",block:"start"});
    }
    function renderResult(){
      const lv=levels(),mv=means(),raw=rawCode(lv),m=match(mv,lv),best=m[0];
      const hiddenHit=st.ans.some((a,k)=>QS[k][0]<0&&a!=null&&QS[k][2][a][1]===9);
      let o;
      if(hiddenHit){o={...R3,c:"var(--brown)",pct:null,raw,lv,mv,note:`Hidden type unlocked. Your closest regular type was ${nb(best.t.name)} (${best.pct}%).`}}
      else if(best.pct<CUT){o={...H0,c:"var(--brown)",pct:best.pct,raw,lv,mv,note:`Your best match was only ${best.pct}% (${nb(best.t.name)}). Please collect more data and try again.`}}
      else{
        const ties=m.slice(1).filter(r=>r.pct===best.pct).map(r=>nb(r.t.name));
        o={code:best.t.code.slice(0,5),name:best.t.name,tag:best.t.tag,quote:best.t.quote,desc:best.t.desc,pct:best.pct,raw,lv,mv,c:colOf(best.t.code),
           note:ties.length?`Tied at ${best.pct}% with ${ties.join(" and ")}. Your main effects broke the tie.`:""}}
      resMain=o;resM=m;resCtx={raw,lv,mv};
      resCode=hiddenHit?"R3":best.pct<CUT?"H0":best.t.code.slice(0,5);
      $("resCard").innerHTML=card(o);
      $("runners").innerHTML=m.slice(0,5).map((r,j)=>`<li><button type="button" class="run${j===0&&o.name===r.t.name?" sel":""}" data-j="${j}"><span>${j+1}. ${esc(nb(r.t.name))}</span><b>${r.pct}%</b></button></li>`).join("");
      if(o.name!==best.t.name)$("runners").insertAdjacentHTML("afterbegin",`<li><button type="button" class="run sel" data-j="-1"><span>Your result: ${esc(o.name)}</span><b>${o.pct!=null?o.pct+"%":"★"}</b></button></li>`);
      lastCopy=`I’m ${o.name}${o.pct!=null?` (${o.pct}% match)`:""} on BLUE, the Best Linear Unbiased Evaluation of statisticians. “${o.quote}”`;
      $("copied").textContent="";
      if(typeof renderShare==="function")renderShare();
    }
    
    $("startBtn").addEventListener("click",()=>{if(st.ans.every(a=>a!=null)){renderResult();show("result")}else{show("quiz");renderQ()}});
    $("qOpts").addEventListener("click",e=>{
      const b=e.target.closest(".opt");if(!b)return;
      st.ans[st.ord[st.i]]=+b.dataset.k;
      [...$("qOpts").children].forEach(x=>x.classList.toggle("sel",x===b));
      setTimeout(()=>{if(st.i<N-1){st.i++;renderQ()}else{renderResult();show("result");lbSubmit()}},180);
    });
    $("runners").addEventListener("click",e=>{const b=e.target.closest(".run");if(b)viewRun(+b.dataset.j)});
    $("backBtn").addEventListener("click",()=>{if(st.i>0){st.i--;renderQ()}});
    const reset=()=>{st={i:0,ans:Array(N).fill(null),perm:QS.map(q=>shuf(q[2])),ord:shuf(QS),view:"intro"};show("intro")};
    $("quitBtn").addEventListener("click",reset);
    $("againBtn").addEventListener("click",reset);
    $("resHome").addEventListener("click",()=>{if(location.hash)location.hash="";show("intro")});
    $("resTypes").addEventListener("click",()=>{show("intro");$("menuSec").scrollIntoView({behavior:"smooth",block:"start"})});
    /* Save my result: draw the result card as a PNG (html2canvas, loaded on first use) */
    let h2cP=null;
    const loadH2C=()=>h2cP||(h2cP=new Promise((res,rej)=>{const sc=document.createElement("script");sc.src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";sc.onload=()=>res(window.html2canvas);sc.onerror=()=>{h2cP=null;rej(new Error("load"))};document.head.appendChild(sc)}));
    const say=t=>{$("copied").textContent=t};
    function showImg(blob,why){
      const box=$("copied");box.textContent="";
      const p=document.createElement("p");p.textContent=why+" Right-click or long-press the image to save it.";p.style.margin="0 0 8px";
      const img=new Image();img.src=URL.createObjectURL(blob);img.alt="Your BLUE test result card";img.className="shot-img";
      box.append(p,img);
    }
    $("copyBtn").addEventListener("click",async()=>{
      const btn=$("copyBtn");if(btn.disabled||!resMain)return;
      btn.disabled=true;say("Preparing your card…");
      let shot=null;
      try{
        const h2c=await loadH2C();
        shot=document.createElement("div");shot.className="shot";
        shot.innerHTML=`<p class="shot-brand"><span class="bl">B</span>EST <span class="bl">L</span>INEAR <span class="bl">U</span>NBIASED <span class="bl">E</span>VALUATION</p>${card(resMain)}<p class="disclaim">BLUE test · Unbiased, but not consistent.</p>`;
        document.body.appendChild(shot);
        if(document.fonts&&document.fonts.ready)await document.fonts.ready;
        const cv=await h2c(shot,{scale:2,backgroundColor:"#fffef2",logging:false});
        const blob=await new Promise(r=>cv.toBlob(r,"image/png"));
        if(!blob)throw new Error("blob");
        try{
          const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="blue-test.png";
          document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
          say("Saved as blue-test.png.");
        }catch(e){showImg(blob,"Your browser blocked the download.")}
      }catch(e){say("Couldn’t create the image. Check your connection and try again.")}
      finally{if(shot)shot.remove();btn.disabled=false}
    });
    
    /* ---------- Leaderboard (Supabase). Paste your project URL and publishable key to turn it on. ---------- */
    const lbOn=!!(LB.url&&LB.key);
    let lbCounts={},lbReady=false,resCode="",sessCid="";
    const uuid=()=>(window.crypto&&crypto.randomUUID)?crypto.randomUUID():"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16)});
    function cid(){try{let c=localStorage.getItem("blue-cid");if(!c){c=uuid();localStorage.setItem("blue-cid",c)}return c}catch(e){return sessCid||(sessCid=uuid())}}
    async function lbRpc(fn,body){
      const h={"apikey":LB.key,"Content-Type":"application/json"};
      if(LB.key.startsWith("eyJ"))h.Authorization="Bearer "+LB.key;
      const r=await fetch(LB.url.replace(/\/+$/,"")+"/rest/v1/rpc/"+fn,{method:"POST",headers:h,body:JSON.stringify(body||{})});
      if(!r.ok)throw new Error("HTTP "+r.status);
      const t=await r.text();return t?JSON.parse(t):null;
    }
    const pct1=(n,t)=>t?(n/t*100).toFixed(1):"0.0";
    function renderLB(){
      const total=Object.values(lbCounts).reduce((a,b)=>a+b,0);
      $("lbTotal").textContent=`${total.toLocaleString()} tested`;
      const rows=TYPES.map(t=>({t,n:lbCounts[t.code.slice(0,5)]||0}));
      const top=rows.filter(r=>r.n>0).sort((a,b)=>b.n-a.n||a.t.name.localeCompare(b.t.name)).slice(0,5);
      const max=top.length?top[0].n:1;
      $("lbList").innerHTML=top.length?top.map((r,i)=>`<li class="lb-row"><span class="lb-rank">${i+1}</span><span class="lb-name">${esc(nb(r.t.name))}</span><span class="lb-pct">${pct1(r.n,total)}%</span><p class="lb-quote">“${esc(r.t.quote)}”</p><div class="lb-bar"><i style="width:${(r.n/max*100).toFixed(1)}%"></i></div></li>`).join(""):`<li class="lb-empty">No results yet. Take the test and be the first on the board!</li>`;
      const rare=rows.slice().sort((a,b)=>a.n-b.n||a.t.name.localeCompare(b.t.name)).slice(0,3);
      $("lbRare").innerHTML=rare.map(r=>`<span class="chip">${esc(nb(r.t.name))} <b>${pct1(r.n,total)}%</b></span>`).join("")
        +`<span class="chip sp">H₀ Insufficient Evidence <b>${pct1(lbCounts.H0||0,total)}%</b></span><span class="chip sp">Reviewer 3 <b>${pct1(lbCounts.R3||0,total)}%</b></span>`;
      renderShare();
    }
    function renderShare(){
      const el=$("lbShare");if(!lbReady||!resMain||!resCode){el.hidden=true;return}
      const total=Object.values(lbCounts).reduce((a,b)=>a+b,0),n=lbCounts[resCode]||0;
      el.textContent=total?`${pct1(n,total)}% of BLUE test takers so far are ${resMain.name}.`:"";el.hidden=!total;
    }
    async function lbLoad(){
      if(!lbOn)return;
      try{
        const rows=await lbRpc("get_counts");lbCounts={};
        (Array.isArray(rows)?rows:[]).forEach(r=>{if(r&&typeof r.type_code==="string")lbCounts[r.type_code]=Number(r.n)||0});
        lbReady=true;renderLB();$("lbSec").hidden=st.view==="quiz"||st.view==="type";
      }catch(e){/* no connection or not set up: keep the leaderboard hidden */}
    }
    async function lbSubmit(){
      if(!lbOn||!resCode)return;
      try{await lbRpc("submit_result",{cid:cid(),code:resCode})}catch(e){}
      lbLoad();
    }
    
    /* type pages: #type-XXXXX */
    const ORDER=["TB","TF","AB","AF"].flatMap(p=>TYPES.filter(t=>t.code.startsWith(p)));
    let tvIdx=0;
    function showType(code){
      const i=ORDER.findIndex(t=>t.code.startsWith(code));if(i<0)return false;
      tvIdx=i;const t=ORDER[i];
      $("tvCard").innerHTML=card({code:t.code.slice(0,5),name:t.name,quote:t.quote,desc:t.desc,lv:t.v,c:"var(--blue)",noMatch:true});
      $("tvName").textContent=t.name;$("tvTag").textContent=t.tag;
      show("type");return true;
    }
    function route(){
      const h=location.hash.slice(1);
      if(h.startsWith("type-")){showType(h.slice(5))}
      else if(h==="types"){show("intro");$("menuSec").scrollIntoView()}
    }
    window.addEventListener("hashchange",route);
    $("tvBack").addEventListener("click",()=>{location.hash="types"});
    $("tvPrev").addEventListener("click",()=>{location.hash="type-"+ORDER[(tvIdx+31)%32].code.slice(0,5)});
    $("tvNext").addEventListener("click",()=>{location.hash="type-"+ORDER[(tvIdx+1)%32].code.slice(0,5)});
    $("tvStart").addEventListener("click",()=>{location.hash="test";$("startBtn").click()});
    
    lbLoad();
    route();
    }