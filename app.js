(()=>{
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const state={items:[],cat:"All",q:""};
const fmt=d=>new Date(d).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});

/* ---------- share button ---------- */
const share=$("#share");
if(share)share.addEventListener("click",async()=>{
  try{
    if(navigator.share){await navigator.share({title:share.dataset.title,url:share.dataset.url});return}
    await navigator.clipboard.writeText(share.dataset.url);
    share.textContent="Link copied ✓";setTimeout(()=>share.textContent="Share update",2000);
  }catch{}
});

/* ---------- feed ---------- */
const feed=$("#feed");
if(feed)load();

async function load(){
  $("#lead").innerHTML="";
  feed.innerHTML='<div class="skel"></div><div class="skel"></div><div class="skel"></div>';
  try{
    const r=await fetch("/data/news-index.json?t="+Date.now(),{cache:"no-store"});
    if(!r.ok)throw new Error("Feed returned HTTP "+r.status);
    const data=await r.json();
    if(!Array.isArray(data))throw new Error("Feed format is invalid");
    state.items=data.filter(x=>x&&x.headline&&x.url).sort((a,b)=>new Date(b.datePublished)-new Date(a.datePublished));
  }catch(err){
    feed.innerHTML='<div class="empty"><b>Updates unavailable</b><p>'+esc(err.message||"Could not load updates.")+'</p><button class="outline" id="retry" type="button">Try again</button></div>';
    $("#retry").onclick=load;return;
  }
  $("#statCount").textContent=state.items.length;
  $("#statLast").textContent=state.items[0]?fmt(state.items[0].dateModified||state.items[0].datePublished):"—";
  chips();draw();
  const s=$("#search");if(!s.dataset.on){s.dataset.on=1;s.addEventListener("input",e=>{state.q=e.target.value.trim().toLowerCase();draw()})}
}

function chips(){
  const cats=["All",...new Set(state.items.map(x=>x.category||"Update"))];
  const box=$("#chips");
  box.innerHTML=cats.length>2?cats.map(c=>'<button class="chip'+(c===state.cat?" on":"")+'" data-c="'+esc(c)+'" type="button">'+esc(c)+'</button>').join(""):"";
  box.onclick=e=>{const b=e.target.closest(".chip");if(!b)return;state.cat=b.dataset.c;chips();draw()};
}

function draw(){
  const lead=$("#lead");
  const list=state.items.filter(x=>(state.cat==="All"||(x.category||"Update")===state.cat)&&(!state.q||(x.headline+" "+x.description+" "+x.category).toLowerCase().includes(state.q)));
  if(!state.items.length){lead.innerHTML="";feed.innerHTML='<div class="empty"><b>No updates yet</b><p>The first update will appear here as soon as it is published.</p></div>';return}
  if(!list.length){lead.innerHTML="";feed.innerHTML='<div class="empty"><b>No matching updates</b><p>Try a different search or category.</p></div>';return}
  const first=list[0],rest=list.slice(1);
  const art=first.image?' img" style="background-image:url(\''+esc(first.image)+'\')':'';
  lead.innerHTML='<article class="lead"><div class="lead-body"><span class="badge-new">LATEST UPDATE</span><h3>'+esc(first.headline)+'</h3><p>'+esc(first.description)+'</p><div class="meta" style="margin-top:22px;justify-content:flex-start;gap:16px"><span class="tag">'+esc(first.category||"Update")+'</span><span>'+fmt(first.datePublished)+'</span>'+(first.readMinutes?'<span>'+first.readMinutes+' min read</span>':"")+'</div><a class="read stretch" href="'+esc(first.url)+'">Read update ↗</a></div><div class="lead-art'+art+'"><b>01</b></div></article>';
  feed.innerHTML=rest.map((x,i)=>{
    const th=x.image?'<div class="thumb" style="background-image:url(\''+esc(x.image)+'\')"></div>':"";
    return '<article class="card">'+th+'<div class="meta"><span class="tag">'+esc(x.category||"Update")+'</span><span>'+fmt(x.datePublished)+'</span></div><h3>'+esc(x.headline)+'</h3><p>'+esc(x.description)+'</p><a class="read stretch" href="'+esc(x.url)+'">Read update ↗</a></article>';
  }).join("");
}

})();
