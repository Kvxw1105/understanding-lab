(()=>{
'use strict';
const L=globalThis.Lab,$=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const demo='一本书只能借给一个人。图书离开书架时，状态从可借变成借出。归还入库后，同一本书再次可借。这里不考虑预约与遗失。';
const example={title:'图书借还：状态如何转移',nodes:[{id:'book',label:'可借',step:1},{id:'borrowed',label:'借出',step:2},{id:'returned',label:'恢复可借',step:3}],
 edges:[{from:'book',to:'borrowed',label:'借出登记',step:2,refs:[2]},{from:'borrowed',to:'returned',label:'归还入库',step:3,refs:[3]}],
 steps:[{plain:'书在书架，可以借。',technical:'初始状态：可借。',refs:[1,2]},{plain:'同一本书已经被借走，别人不能借同一册。',technical:'从可借状态转至借出状态。',refs:[1,2]},{plain:'收到已归还的书，再让它回到可借。',technical:'归还入库触发借出 → 可借。',refs:[3]}],
 recall:'不看图，用自己的话解释同一本书先后经历了什么状态。'};
let draft=null,step=1,pending=null,plainSample=false;
const studio=$('#draft-studio');
const controls={
  open:$('#open-studio'),s:$('#draft-source'),confirm:$('#draft-confirm'),send:$('#draft-send'),cancel:$('#draft-cancel'),
  error:$('#draft-status'),result:$('#draft-result'), sample:$('#draft-example')
};
function announce(s){controls.error.textContent=s;}
function resetConfirmation(){controls.confirm.hidden=true;}
function updateBusy(b){controls.send.disabled=b;controls.s.disabled=b;controls.sample.disabled=b;controls.cancel.hidden=!b;}
controls.open.onclick=()=>studio.showModal();
$('#draft-close').onclick=()=>studio.close();
studio.addEventListener('close',()=>{pending?.abort();resetConfirmation();});
controls.sample.onclick=()=>{controls.s.value=demo;plainSample=true;draft=L.cleanDraft(example,demo);step=1;resetConfirmation();announce('已载入公开合成样例，没有发送请求。');render();};
controls.send.onclick=()=>{
 const s=controls.s.value;
 try{L.sourceLines(s);}catch{announce('请粘贴 20–6500 字符的资料。');return;}
 if(!/^https?:$/.test(location.protocol)){announce('单文件版不连接模型。可先载入离线样例，或使用本机 Node 服务。');return;}
 controls.confirm.hidden=false;announce('');
};
$('#draft-no').onclick=resetConfirmation;
controls.cancel.onclick=()=>pending?.abort();
$('#draft-yes').onclick=async()=>{
 const source=controls.s.value;resetConfirmation();const controller=new AbortController();pending=controller;
 updateBusy(true);announce('正在依据资料组织关系…');
 try{
   const r=await fetch('/api/draft',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({source}),signal:controller.signal});
   const result=await r.json();
   if(!r.ok){announce(result.error==='not_configured'?'本机模型未配置。离线课程和公开样例仍可使用。':result.error==='invalid_output'?'模型没有给出合法的分步关系与来源行号。':result.error==='rate_limit'?'模型额度或频率受限。':'本次模型生成未成功。');return;}
   plainSample=false;draft=L.cleanDraft(result,source);step=1;announce('结构和行号已校验。请核对每一步的含义是否与原文一致。');render();
 }catch(e){announce(e.name==='AbortError'?'已取消。':'暂时无法请求模型，请检查本机服务。');}
 finally{pending=null;updateBusy(false);}
};
function graph(){
 const drawW=350, rowH=78, height=Math.ceil(draft.nodes.length/2)*rowH+20;
 const pos=Object.fromEntries(draft.nodes.map((n,i)=>[n.id,[i%2===0?85:265,Math.floor(i/2)*rowH+46]]));
 const visible=new Set(draft.nodes.filter(n=>n.step<=step).map(n=>n.id));
 const edges=draft.edges.filter(e=>e.step<=step).map((e,i)=>{
  const [x,y]=pos[e.from],[u,v]=pos[e.to];const sx=u-x,sy=v-y,len=Math.hypot(sx,sy);
  const border=Math.min(sx===0?Infinity:62/Math.abs(sx),sy===0?Infinity:28/Math.abs(sy));
  const gap=4/len, from=border+gap,to=1-border-gap;
  return `<path d="M${x+sx*from} ${y+sy*from}L${x+sx*to} ${y+sy*to}" class="wire" marker-end="url(#draft-arrow)"><title>${esc(e.label)}</title></path>`;
 }).join('');
 const nodes=draft.nodes.filter(n=>visible.has(n.id)).map(n=>{
  const [x,y]=pos[n.id],chars=Array.from(n.label);const parts=[];
  while(chars.length)parts.push(chars.splice(0,9).join(''));
  return `<g data-draft-node="${esc(n.id)}"><rect x="${x-62}" y="${y-28}" width="124" height="56" rx="8" class="paper"/>${parts.map((word,i)=>`<text x="${x}" y="${y+5+(i-(parts.length-1)/2)*14}" text-anchor="middle" style="font-size:13px">${esc(word)}</text>`).join('')}</g>`;
 }).join('');
 return `<div class="diagram"><svg viewBox="0 0 ${drawW} ${height}" role="img" aria-label="渐进式关系图"><defs><marker id="draft-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#075b57"/></marker></defs>${edges}${nodes}</svg></div>`;
}
function save(){
 const raw={schema_version:L.VERSION,kind:'unverified-authoring-draft',source:draft.lines,draft:{title:draft.title,nodes:draft.nodes,edges:draft.edges,steps:draft.steps,recall:draft.recall}};
 const url=URL.createObjectURL(new Blob([JSON.stringify(raw,null,2)],{type:'application/json'}));
 const link=document.createElement('a');link.download='understanding-lab-draft.json';link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function render(){
 const s=draft.steps[step-1], lookup=Object.fromEntries(draft.nodes.map(n=>[n.id,n.label])),shown=draft.edges.filter(e=>e.step<=step);
 const refs=[...new Set([...s.refs,...shown.flatMap(e=>e.refs)])];
 controls.result.innerHTML=`<div class="labbox"><p class="eyebrow">${plainSample?'离线演示':'模型草稿 · 未复核'}　${step} / 3</p><h3 class="title">${esc(draft.title)}</h3>
 ${graph()}<p class="lead">${esc(s.plain)}</p><div class="formal"><p class="eyebrow">专业表达</p><p>${esc(s.technical)}</p></div>
 ${shown.map(e=>`<p class="micro">${esc(lookup[e.from])} → ${esc(lookup[e.to])}：${esc(e.label)}</p>`).join('')}
 <details><summary>核对本步引用的资料原句</summary>${refs.map(i=>`<p>${i}. ${esc(draft.lines[i-1])}</p>`).join('')}</details>
 ${step===3?`<p class="sys">闭图后自问：${esc(draft.recall)}</p>`:''}
 <div class="actions"><button id="draft-prev" ${step===1?'disabled':''}>上一步</button><button id="draft-next" class="primary" ${step===3?'disabled':''}>继续展开</button><button id="draft-export">导出草稿</button></div></div>`;
 $('#draft-prev').onclick=()=>{step--;render();$('#draft-prev').focus();};
 $('#draft-next').onclick=()=>{step++;render();(step===3?$('#draft-prev'):$('#draft-next')).focus();};
 $('#draft-export').onclick=save;
}
})();
