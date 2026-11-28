(()=>{
'use strict';
const data=JSON.parse(document.querySelector('#content').textContent),u=data.ui,M=globalThis.UnderstandingModel;
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const T=(x,y,s,cls='label',anchor='middle')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${esc(s)}</text>`;
const circle=(x,y,r,cls='paper')=>`<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
const rect=(x,y,w,h,cls='paper',r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${cls}"/>`;
const path=(d,cls='wire',rest='')=>`<path d="${d}" class="${cls}" ${rest}/>`;
const g=(content,step)=>`<g${step?` data-step="${step}"`:''}>${content}</g>`;
let svgSerial=0;const wrapSVG=(body,h=300)=>{const marker='arrow'+(++svgSerial);return `<svg viewBox="0 0 360 ${h}" role="img" aria-label="${esc(topic.title)}" xmlns="http://www.w3.org/2000/svg"><defs><marker id="${marker}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#32665b"/></marker></defs>${body.replaceAll("url(#a)","url(#"+marker+")")}</svg>`};
let topic=data.topics.find(t=>t.id==='water')??data.topics[0],state=M.defaults(topic),stage='learn',step=1,term=null,choice=null,verdict=null,baseline=null,recallText='',status='';
let events=[];try{events=JSON.parse(localStorage.getItem('understanding-lab.events')||'[]');if(!Array.isArray(events))events=[]}catch{}
const append=(e)=>{events.push(e);try{localStorage.setItem('understanding-lab.events',JSON.stringify(events));return true}catch{return false}};
const labels={personA:'\u7532',personB:'\u4e59',contract:'\u62b5\u62bc\u5408\u540c',effective:'\u6709\u6548',house:'\u7532\u7684\u623f\u5c4b',gate:'\u62b5\u62bc\u767b\u8bb0',right:'\u62b5\u62bc\u6743',yet:'\u672a\u8bbe\u7acb',yes:'\u5df2\u8bbe\u7acb',registered:'\u5df2\u767b\u8bb0',pending:'\u672a\u767b\u8bb0',agreement:'\u4e24\u4eba\u7684\u7ea6\u5b9a',property:'\u623f\u5c4b\u4e0a\u7684\u6743\u5229',voltage:'\u7535\u6e90',resistance:'\u7535\u963b',current:'\u7535\u6d41',unknown:'\u5f85\u9884\u6d4b',scope:'\u6a21\u578b\u524d\u63d0'};
function person(x,y,label){return circle(x,y,21)+`<circle cx="${x}" cy="${y-5}" r="6" fill="#62827b"/><path d="M${x-12} ${y+12}Q${x-12} ${y+1} ${x} ${y+1}Q${x+12} ${y+1} ${x+12} ${y+12}Z" fill="#62827b"/>`+T(x,y+42,label)}
function mortgageSvg(out,mode,focus){const reg=state.registered==='yes',hidden=mode==='predict',isLearn=mode==='learn';let result=hidden?null:out;const valid=result!=='invalid';const active=result==='established';const undetermined=hidden||result==='invalid';
let body=T(14,23,'01  '+labels.agreement,'minor','start')+rect(8,35,344,100,'area',8)+path('M63 76H297',valid?'wire':'warn')+person(40,76,labels.personA)+person(320,76,labels.personB)+rect(111,51,138,51,'paper')+T(180,72,labels.contract)+T(180,91,valid?labels.effective:'\u65e0\u6548','minor');
body+=g(T(14,163,'02  '+labels.property,'minor','start')+rect(8,176,344,111,'area',8)+`<g transform="translate(55 218)"><path d="M-34 0L0 -28L34 0Z" fill="#a77759" stroke="#8f694d"/><rect x="-27" y="0" width="54" height="34" class="house"/><rect x="-7" y="14" width="14" height="20" fill="#987c58"/><rect x="-20" y="6" width="10" height="11" fill="#779591"/></g>`+T(55,275,labels.house,'minor'),2);
body+=g(path('M95 227H153',reg?'wire':'ghost')+rect(153,199,58,55,reg?'paper':'area')+T(182,220,labels.gate,'minor')+T(182,240,reg?labels.registered:labels.pending,'minor')+path('M211 227H269',active?'wire':'ghost',active?'marker-end="url(#a)"':'')+circle(302,227,27,active?'paper':'area')+T(302,223,labels.right,'minor')+T(302,241,undetermined?(hidden?labels.unknown:'\u672a\u5224\u65ad'):active?labels.yes:labels.yet,'minor'),3);
if(focus==='contract')body+=g(`<rect x="109" y="49" width="142" height="55" rx="8" fill="none" stroke="#b48746" stroke-width="3"/>`,'1-1');
if(focus==='property')body+=g(`<rect x="10" y="178" width="340" height="107" rx="8" fill="none" stroke="#b48746" stroke-width="3"/>`,'2-2');
if(focus==='gate')body+=g(`<rect x="151" y="197" width="62" height="59" rx="8" fill="none" stroke="#b48746" stroke-width="3"/>`,'3-3');
return wrapSVG(body,300)}
function circuitSvg(out,mode,focus){let hidden=mode==='predict',amp=Number(out)||0;let body=rect(12,12,336,276,'area',12)+path('M72 91H288V231H72V168M72 130V91','wire')+path('M49 130H95M58 150H86','wire')+path('M72 150V168','wire')+T(72,48,labels.voltage)+T(72,67,state.voltage+' V','minor');
body+=g(rect(237,121,102,73,'paper')+T(288,144,labels.resistance)+T(288,170,state.resistance+' \u03a9'),2);
body+=g(path('M129 91H230','wire','marker-end="url(#a)"')+`<path d="M128 231H230" stroke="#32665b" stroke-width="${hidden?3:amp*2+2}" stroke-linecap="round"/>`+T(180,193,labels.current)+T(180,211,hidden?labels.unknown:out+' A'),3);
let box={voltage:[34,32,76,140],resistance:[235,119,106,77],current:[122,174,116,45]}[focus];if(box)body+=g(`<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" rx="8" fill="none" stroke="#b48746" stroke-width="3"/>`,focus==='voltage'?'1-1':focus==='resistance'?'2-2':'3-3');return wrapSVG(body,300)}
const diagram=visual;
function button(label,action,cls='',attrs=''){return `<button type="button" class="${cls}" data-action="${action}" ${attrs}>${esc(label)}</button>`}
function formal(text){return `<div class="formal"><div class="eyebrow">${u.formal}</div><p>${esc(text)}</p></div>`}
function variableControls(){return topic.vars.map(v=>`<div class="group"><label>${esc(v.label)}</label><div class="controls">${v.options.map(o=>button(o.label,'var','',`data-key="${esc(v.id)}" data-value="${esc(o.value)}" aria-pressed="${state[v.id]===o.value}"`)).join('')}</div></div>`).join('')}
function terms(){return `<div class="line"></div><div class="eyebrow">${u.help}</div><div class="termrow">${topic.terms.map((t,i)=>button(t.name,'term','',`data-index="${i}" aria-pressed="${term===i}"`)).join('')}</div>${term===null?'':`<div class="termnote"><strong>${esc(topic.terms[term].name)}</strong><p>${esc(topic.terms[term].plain)}</p><small>${esc(topic.terms[term].question)}</small>${button(u.ask,'copy')}</div>`}`}
function sources(){return `<details><summary>${u.source}</summary><p>${esc(topic.source)}</p><p>${esc(topic.scope)}</p>${topic.id==='mortgage'?'<p><a href="https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/bgt/art/2023/art_60fb3863b7364b759123a42d1df568ca.html" target="_blank" rel="noopener noreferrer">\u6cd5\u6761\u5168\u6587</a></p>':''}</details>`}
function renderCore(){
 $('#brand').textContent=u.brand;$('#tag').textContent=u.tag;$('#local').textContent=u.local;$('#export').textContent=u.export;$('#export').disabled=events.length===0;
 $('#topicTag').textContent=topic.tag;$('#heading').textContent=stage==='rebuild'?u.rebuild:topic.title;$('#intro').textContent=stage==='rebuild'?'':topic.intro;
 $('#topics').innerHTML=data.topics.map(t=>`<option value="${esc(t.id)}"${t.id===topic.id?' selected':''}>${esc(t.title)}</option>`).join('');
 const phases=[['learn',u.learn],['experiment',u.experiment],['predict',u.predict],['rebuild',u.rebuild]];
 $('#toolbar').innerHTML=phases.map(([id,label])=>button(label,'stage','',`data-value="${id}" aria-pressed="${stage===id}"`)).join('');
 const r=M.outcome(topic,state),learn=stage==='learn',experiment=stage==='experiment',prediction=stage==='predict',rebuild=stage==='rebuild';
 if(rebuild){$('#scene').innerHTML='';$('#scene').classList.add('hidden');$('#lesson').classList.remove('hidden');$('#lesson').innerHTML=`<div class="eyebrow">${u.closed}</div><h2 class="title">${esc(topic.recall)}</h2><textarea id="recall" placeholder="${u.placeholder}" aria-label="${u.rebuild}">${esc(recallText)}</textarea><div class="actions">${button(u.submit,'save','primary',recallText.trim()?'':'disabled')}${button(u.recall,'stage','',`data-value="experiment"`)}</div><div class="status" role="status">${esc(status)}</div><p class="status">${u.privacy}</p>`;return}
 $('#scene').classList.remove('hidden');$('#lesson').classList.remove('hidden');
 const conceal=prediction&&!verdict;
 $('#scene').innerHTML=`<div class="diagram" id="drawing">${diagram(conceal?null:r.answer,conceal?'predict':learn?'learn':'experiment',learn?topic.steps[step-1].focus:null)}</div>${conceal?'':`<div class="legend">${topic.legend.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`}${learn?'':variableControls()}${conceal?'':sources()}`;
 $('#drawing').querySelectorAll('[data-step]').forEach(x=>{x.style.display=M.visible(x.getAttribute('data-step'),learn?step:99)?'':'none'});
 if(learn){const st=topic.steps[step-1];$('#lesson').innerHTML=`<div class="eyebrow">${u.learn} &nbsp; ${step} / ${topic.steps.length}</div><h2 class="title">${esc(st.title)}</h2><p class="lead">${esc(st.plain)}</p>${formal(st.formal)}${terms()}<div class="actions">${button(u.prev,'prev','',step===1?'disabled':'')}${button(step===topic.steps.length?u.try:u.next,'next','primary')}</div>`}
 if(experiment){$('#lesson').innerHTML=`<div class="eyebrow">${u.changed}</div><h2 class="title">${esc(r.title)}</h2><p class="lead">${esc(r.plain)}</p><div class="formal"><div class="eyebrow">${u.constant}</div><strong>${esc(r.constant)}</strong></div>${formal(r.formal)}${baseline?`<p class="status">${esc(baseline.title)} &rarr; ${esc(r.title)}</p>`:''}${terms()}<div class="actions">${button(u.predict,'stage','primary','data-value="predict"')}${button(u.rebuild,'stage','','data-value="rebuild"')}</div>`}
 if(prediction){if(!verdict){$('#lesson').innerHTML=`<div class="eyebrow">${u.predict}</div><h2 class="title">${esc(topic.question)}</h2>${topic.choices.map(c=>button(c.label,'choice','choice',`data-value="${esc(c.id)}" aria-pressed="${choice===c.id}"`)).join('')}<div class="actions">${button(u.show,'check','primary',choice===null?'disabled':'')}</div>`}
 else{$('#lesson').innerHTML=`<div class="feedback ${verdict.correct?'good':'bad'}">${verdict.correct?u.correct:u.wrong}</div><div class="comparison"><div><div class="eyebrow">${u.your}</div><strong>${esc(topic.choices.find(c=>c.id===verdict.answer).label)}</strong>${diagram(verdict.answer,'comparison')}</div><div><div class="eyebrow">${u.expected}</div><strong>${esc(r.title)}</strong>${diagram(r.answer,'experiment')}</div></div><p class="lead">${esc(r.plain)}</p>${formal(r.formal)}<div class="actions">${button(u.again,'again')}${button(u.rebuild,'stage','primary','data-value="rebuild"')}</div><div class="status">${esc(status)}</div>`}}
}
const L=globalThis.Lab;
let time=1, playing=0, locked=null, compare=null, activeAnchor=null, noteText='', noteParent=null, retell=null, aiResult=null, aiBusy=false, ctl=null, transfer='', memory=null;
const retellLabels={aligned:'命中关系和条件',conflict:'检测到相反说法',unobserved:'没有识别出这条关系',unclear:'有歧义，需复核',unqualified:'方向匹配，条件未识别'};
const addonBtn=(label,action,attrs='',cls='')=>button(label,action,cls,attrs);
function stopPlay(){clearInterval(playing);playing=0;}
function moveTo(id,from=''){
 const item=data.topics.find(x=>x.id===id);
 if(!item)return;
 if(from)saveEvent('transfer',{related_to:item.id,assessment:'navigation_only'});
 topic=item;state=M.defaults(topic);recallText='';baseline=null;transfer=from;setStage('learn');
}
function saveEvent(kind,extra){return append(M.event(topic,kind,{...extra,schema_version:L.VERSION,policy:'understanding-lab/local-v0.2',revision:L.sourceRef(topic).version}));}
function waterSvg(out,mode,focus,viewState){
 const hidden=mode==='predict', learning=mode==='learn', r=learning?0:time;
 const result=L.tank(viewState,r),natural=L.tank(viewState,1)[1]-4;
 const dir={rise:1,fall:-1,flat:0}[out];
 const alternative=!hidden&&mode==='comparison'&&dir!==undefined&&dir!==Math.sign(natural);
 const level=hidden?4:alternative?Math.max(0,Math.min(10,4+dir*2)):result.at(-1);
 const points=result.map((v,i)=>[54+44*i,276-4.1*v]);
 const node=(id,html)=>{const n=L.WATER_SCENE.nodes.find(x=>x.id===id);return g(`<g data-node="${id}" data-anchor="${topic.anchorNotes[id]?id:'stock'}">${html}</g>`,String(n.step));};
 const marker='waterArrow'+(++svgSerial);
 const body=`<defs><marker id="${marker}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#176e79"/></marker></defs>`
 +node('stock',rect(108,83,144,107,'paper',8)+`<rect class="water" x="113" y="${185-level*9}" width="134" height="${level*9}" rx="2"/>`+T(180,141,hidden?'起点 4 L':alternative?'你的方向示意':`${level} / 10 L`))
 +node('inflow',T(58,38,'进水流量','minor')+T(58,57,viewState.inflow+' L/s')+`<path data-edge="fill" class="waterpath" d="M32 78H130V106" marker-end="url(#${marker})"/>`)
 +node('outflow',T(303,96,'出水能力','minor')+T(303,115,viewState.outflow+' L/s')+`<path data-edge="drain" class="waterpath${level===0&&!hidden?' idle':''}" d="M247 167H320" marker-end="url(#${marker})"/>`)
 +node('boundary',T(180,211,hidden?'先选变化方向':learning?'流量差积成存量':alternative?'非规则结果':`第 ${r} 秒 · ${level===10?'到达上限':level===0?'到达下限':'在容量范围内'}`,'minor'))
 +(!hidden&&!learning&&!alternative?g(`<path class="axis" d="M54 230V276H320"/><path class="waterpath" d="${points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ')}"/>`+points.map(([x,y])=>circle(x,y,3,'accent')).join('')+T(30,239,'10 L','minor')+T(30,275,'0 L','minor')+T(54,292,'0 s','minor')+T(318,292,'6 s','minor'),'3'):'');
 return wrapSVG(body,(learning||hidden||alternative)?226:300);
}
function visual(out,mode,focus,viewState=state) {
 if(topic.id==='water')return waterSvg(out,mode,focus,viewState);
 const keep=state;try{state=viewState;return topic.id==='mortgage'?mortgageSvg(out,mode,focus):circuitSvg(out,mode,focus);}finally{state=keep}
}
function retellHTML(){
 if(!retell)return '';
 const cells=retell.analysis.map(r=>`<div class="note-item"><strong>${esc(r.from)} → ${esc(r.to)}</strong> <span class="pill ${r.state}">${retellLabels[r.state]}</span>${r.evidence.map(x=>`<p>「${esc(x)}」</p>`).join('')}</div>`).join('');
 const reference=retell.analysis.map(r=>`<div class="note-item"><strong>${esc(r.from)} → ${esc(r.to)}</strong><p>${esc(r.rule)}</p></div>`).join('');
 const repair=retell.analysis.find(r=>r.state==='conflict')||retell.analysis.find(r=>r.state==='unqualified')||retell.analysis.find(r=>r.state==='unobserved'||r.state==='unclear');
 if(modeRetell==='retry')return '';
 return `<section class="labbox"><p class="eyebrow">复述后 · 关系对照</p><p class="micro">左图只使用你刚提交的原话。当前离线版只识别有限句式；没有匹配不等于你没有理解。</p>
 <div class="perspective"><section aria-label="你的模型"><h3>你的关系图</h3>${cells}</section><section aria-label="参考模型"><h3>参考关系图</h3>${reference}</section></div>
 <p class="micro">依据：${esc(topic.source)}　${esc(topic.scope)}</p>
 <p class="sys">${repair?'下一次只补这一处：'+esc(repair.from)+'和'+esc(repair.to)+'是怎样连接的？什么条件下这句话不成立？':'这些句式已匹配。试着换一个例子，重讲一次，不据此判定掌握。'}</p>
 <div class="actions">${addonBtn('收起对照，再解释','retell-retry','','primary')}${addonBtn('交给已配置的模型复核','retell-ai')}</div>${aiPanel()}</section>`;
}
let modeRetell='normal', aiConfirm=null;
function aiPanel(){
 if(aiConfirm)return `<div class="sys"><p>将发送当前${aiConfirm.kind==='retell'?'这段复述':'这条追问'}与本课的公开依据给已配置模型，不发送历史记录。</p><div class="actions">${addonBtn('确认发送','ai-send','','primary')}${addonBtn('不发送','ai-reject')}</div></div>`;
 if(aiBusy)return '<div class="sys" role="status">正在请求模型… '+addonBtn('取消请求','ai-cancel')+'</div>';
 if(!aiResult)return '';
 if(aiResult.error)return `<p class="sys" role="status">${esc(aiResult.error)}</p>`;
 return `<div class="sys" role="status"><strong>模型辅助 · 不作为来源或掌握判定</strong><p>${esc(aiResult.plain)}</p><p>${esc(aiResult.technical)}</p><ul>${aiResult.evidence.map(x=>`<li>所引课程原句：${esc(x)}</li>`).join('')}</ul></div>`;
}
const anchorNames={contract:'合同',property:'房屋关系',gate:'登记',voltage:'电压',resistance:'电阻',current:'电流',inflow:'进水',outflow:'出水',stock:'水量'};
function anchorsHTML(){
 const known=topic.steps.map(x=>x.focus), shown=stage==='learn'?known.slice(0,step):known;
 return `<div class="rail"><div class="eyebrow">把问题钉在图上</div><div class="termrow">${shown.map(id=>addonBtn(anchorNames[id]??id,'anchor',`data-value="${esc(id)}" aria-pressed="${activeAnchor===id}"`)).join('')}</div>${activeAnchor?notesHTML():''}</div>`;
}
function notesHTML(){
 const notes=events.filter(e=>e.kind==='followup'&&e.object_id==='demo/'+topic.id&&e.anchor_id===activeAnchor).slice(-12);
 const item=n=>`<div class="note-item"><p>${esc(typeof n.text==='string'?n.text:'')}</p>${addonBtn('在这条下追问','note-reply',`data-value="${esc(n.event_id)}"`)}</div>`;
 return `<div class="labbox"><h3 class="title">${esc(anchorNames[activeAnchor]??activeAnchor)}</h3><p>${esc(topic.anchorNotes[activeAnchor])}</p>${notes.map(item).join('')}
 ${noteParent?`<p class="micro">回复：${esc((notes.find(n=>n.event_id===noteParent)?.text??'').slice(0,80))}</p>`:''}<label for="note">记下这一步的问题</label><textarea id="note" maxlength="800" placeholder="具体是哪一个关系说不通？">${esc(noteText)}</textarea><div class="actions">${addonBtn('钉在图上','note-save','','primary')}${addonBtn('让模型解释这一步','note-ai')}</div>${memory?`<p class="micro" role="status">${esc(memory)}</p>`:''}${aiPanel()}</div>`;
}
function sandboxHTML(){
 const lock=topic.vars.find(v=>v.id===locked);
 const chosen=compare;
 return `<section class="labbox"><div class="eyebrow">实验控制台</div><h3 class="title">只改一件事</h3>
 <p class="micro">${lock?'已锁定 '+esc(lock.label)+'；另一项仍可改变。':'在上方切换一项，下面保留对照。可锁定一个变量，避免误改。'}</p>
 <div class="termrow">${topic.vars.length>1?topic.vars.map(v=>addonBtn('锁定 '+v.label,'lock',`data-value="${esc(v.id)}" aria-pressed="${locked===v.id}"`)).join(''):''}${addonBtn('恢复初始设定','reset-exp')}</div>
 ${chosen?`<div class="comparehead"><div><span class="eyebrow">如果没改</span><strong class="comparison-label">${esc(chosen.from.title)}</strong></div><div><span class="eyebrow">只改 ${esc(topic.vars.find(v=>v.id===chosen.key).label)}</span><strong class="comparison-label">${esc(chosen.to.title)}</strong></div></div><p class="micro">${chosen.held.length?'保持不变：'+esc(chosen.held.map(x=>x.label+' '+x.value).join('；')):'除这个开关外，前提不动。'}</p>`:''}
 ${topic.id==='water'?`<label for="time">时间切片 · <output id="time-label">${time} s</output></label><input type="range" id="time" min="0" max="6" value="${time}" aria-label="水箱时间"><p class="micro" id="timeline-reading">此刻存量：${L.tank(state,time).at(-1)} L</p><div class="termrow">${addonBtn(playing?'暂停时间':'播放 6 秒','play')}${addonBtn('第 0 秒','zero')}</div>`:''}
 </section>`;
}
function routeHTML(){
 if(!topic.related?.length)return '';
 const link=data.topics.find(t=>t.id===topic.related[0]);
 const message=topic.id==='mortgage'?'复用「保持前提不变、只替换一个条件」；换到电路中，结论不再是法律状态。':'复用「输入 → 中介关系 → 结果」；水量是累积量，电流不是。不要照搬公式。';
 return `<div class="rail"><div class="eyebrow">${transfer?'从 '+esc(data.topics.find(t=>t.id===transfer)?.title??'上一课')+' 迁入':'跨知识点 · 同一推理动作'}</div><p class="micro">${esc(message)}</p>${addonBtn('把变量法带到：'+link.title,'transfer',`data-value="${esc(link.id)}"`,'related')}</div>`;
}
function render(){
 renderCore();
 $('#lesson').classList.toggle('retell',stage==='rebuild');
 if(stage==='rebuild'){
   $('#recall').maxLength=2000;
   $('#lesson').insertAdjacentHTML('beforeend',retellHTML());
   return;
 }
 if(stage==='predict')return;
 const drawer=$('#drawing');
 if(stage==='learn')drawer?.insertAdjacentHTML('afterend',`<div class="mobile-step">${addonBtn(step===topic.steps.length?u.try:u.next,'scene-next','','primary')}</div>`);
 drawer?.insertAdjacentHTML('beforebegin',`<div class="scene-toolbar"><span class="eyebrow">结构图 · ${stage==='learn'?'渐进展开':'变量联动'}</span><span class="token">${stage==='learn'?String(step).padStart(2,'0')+' / '+String(topic.steps.length).padStart(2,'0'):'LIVE MODEL'}</span></div>`);
 $('#scene').insertAdjacentHTML('beforeend',stage==='experiment'?sandboxHTML():'');
 $('#lesson').insertAdjacentHTML('beforeend',anchorsHTML()+routeHTML());
 if(locked)for(const b of document.querySelectorAll(`[data-action="var"][data-key="${locked}"]`))b.disabled=true;
}
const providerErrors={not_configured:'还没有启用模型。离线功能仍然可用。请通过本机 Node 服务配置模型。',invalid_output:'模型没有给出可核对的课程原句，本次结果未采用。',rate_limit:'模型额度或请求频率受限。',auth:'模型认证失败，请检查本机配置。',timeout:'模型请求超时。',unavailable:'模型暂不可用。'};
async function sendAI(request){
 if(!/^https?:$/.test(location.protocol)){aiConfirm=null;aiResult={error:providerErrors.not_configured};render();return;}
 const controller=new AbortController();ctl=controller;aiConfirm=null;aiBusy=true;aiResult=null;render();
 try{
   const response=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify(request)});
   const v=await response.json();
   if(ctl===controller)aiResult=response.ok?v:{error:providerErrors[v.error]??providerErrors.unavailable};
 }catch(e){if(ctl===controller)aiResult={error:e.name==='AbortError'?'已取消。':providerErrors.not_configured};}
 finally{if(ctl===controller){aiBusy=false;ctl=null;render();}}
}
function clearAI(){ctl?.abort();ctl=null;aiBusy=false;aiConfirm=null;aiResult=null;}
function redrawWater(){
 const d=$('#drawing');
 if(!d||topic.id!=='water')return;
 const next=L.tank(state,time).at(-1), w=d.querySelector('.water');
 if(w){w.setAttribute('y',185-next*9);w.setAttribute('height',next*9);}
 // Update the graph and labels without replacing the timeline or its focus.
 const label=d.querySelector('[data-node="stock"] text');if(label)label.textContent=next+' / 10 L';
 const boundary=d.querySelector('[data-node="boundary"] text');if(boundary)boundary.textContent='第 '+time+' 秒 · '+(next===10?'到达上限':next===0?'到达下限':'在容量范围内');
 const line=d.querySelector('path.axis')?.nextElementSibling;if(line){line.setAttribute('d',L.tank(state,time).map((v,i)=>(i?'L':'M')+(54+44*i)+' '+(276-4.1*v)).join(' '));const dots=line.parentNode.querySelectorAll('circle'); for(const dot of dots)dot.remove();L.tank(state,time).forEach((v,i)=>line.insertAdjacentHTML('afterend',circle(54+44*i,276-4.1*v,3,'accent')));}
 const out=d.querySelector('[data-edge="drain"]');out?.classList.toggle('idle',next===0);
 const slider=$('#time');if(slider)slider.value=time;const tag=$('#time-label');if(tag)tag.textContent=time+' s';const reading=$('#timeline-reading');if(reading)reading.textContent='此刻存量：'+next+' L';
}

function setStage(s){stopPlay();clearAI();activeAnchor=null;noteParent=null;noteText='';memory=null;time=1;locked=null;compare=null;retell=null;modeRetell='normal';stage=s;choice=null;verdict=null;term=null;status='';if(s==='learn'){step=1;state=M.defaults(topic);baseline=null}render()}
$('#topics').addEventListener('change',e=>{moveTo(e.target.value)});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b)return;const d=b.dataset;switch(d.action){
case 'stage':setStage(d.value);break;
case 'scene-next':case 'next':if(step<topic.steps.length){step++;term=null;activeAnchor=null;clearAI();render()}else setStage('experiment');break;
case 'prev':step=Math.max(1,step-1);term=null;activeAnchor=null;clearAI();render();break;
case 'var':if(locked===d.key||state[d.key]===d.value)break;stopPlay();compare=L.counterfactual(topic,state,d.key,d.value,M);baseline=null;state=compare.after;choice=null;verdict=null;status='';if(stage==='experiment')saveEvent('counterfactual',{changes:{before:compare.before,after:compare.after,key:compare.key},assessment:'simulation_only'});render();break;
case 'term':term=term===Number(d.index)?null:Number(d.index);render();break;
case 'copy':{const text=topic.title+'\n'+topic.terms[term].question+'\n'+topic.source;try{await navigator.clipboard.writeText(text);b.textContent=u.copied}catch{b.textContent=u.copyFail}break}
case 'choice':choice=d.value;render();break;
case 'check':if(choice===null||verdict)return;verdict=M.predict(topic,state,choice);status=saveEvent('prediction',{variables:{...state},...verdict,prompt_level:'supported_or_previously_revealed',assessment:'deterministic_choice'})?'':u.notSaved;render();break;
case 'again':choice=null;verdict=null;status='';render();break;
case 'save':if(!recallText.trim()||recallText.length>2000)return;retell={raw:recallText,analysis:L.scanRetell(topic,recallText)};modeRetell='normal';clearAI();status=saveEvent('retell',{raw_answer:recallText,question:topic.recall,prompt_level:'closed_scene_after_learning',assessment:'heuristic_not_mastery'})?u.saved:u.notSaved;recallText='';render();break;
case 'retell-retry':modeRetell='retry';retell=null;clearAI();status='对照已收起。用自己的话重新解释。';render();$('#recall').focus();break;
case 'retell-ai':if(retell){aiConfirm={topic:topic.id,kind:'retell',text:retell.raw};render()}break;
case 'note-ai':if(noteText.trim()){aiConfirm={topic:topic.id,kind:'followup',anchor:activeAnchor,text:noteText.trim()};render()}else{memory='先写一句你想追问的内容。';render();$('#note')?.focus();}break;
case 'ai-send':if(aiConfirm)await sendAI(aiConfirm);break;
case 'ai-reject':clearAI();render();break;
case 'ai-cancel':ctl?.abort();break;
case 'anchor':activeAnchor=activeAnchor===d.value?null:d.value;noteText='';noteParent=null;memory=null;clearAI();render();if(activeAnchor)$('#note')?.focus();break;
case 'note-save':if(activeAnchor&&noteText.trim()){memory=saveEvent('followup',{anchor_id:activeAnchor,parent_id:noteParent,text:noteText.trim(),assessment:'learner_question'})?'已保存在这个节点。':u.notSaved;noteText='';noteParent=null;render();}break;
case 'note-reply':noteParent=d.value;render();$('#note')?.focus();break;
case 'lock':locked=locked===d.value?null:d.value;render();break;
case 'reset-exp':stopPlay();state=M.defaults(topic);locked=null;compare=null;time=1;render();break;
case 'transfer':moveTo(d.value,topic.id);break;
case 'play':if(playing){stopPlay();render();break;}time=0;render();playing=setInterval(()=>{time++;redrawWater();if(time>=6){stopPlay();const btn=$('[data-action="play"]');if(btn)btn.textContent='播放 6 秒';}},700);$('[data-action="play"]').textContent='暂停时间';break;
case 'zero':stopPlay();time=0;render();break;
case 'export':case 'export-objects':case 'export-renderer':{const withEvents=d.action==='export';const file=new Blob([JSON.stringify(d.action==='export-renderer'?L.rendererProjection(topic):L.bundle(data.topics,events,withEvents),null,2)],{type:'application/json'});const link=document.createElement('a');link.href=URL.createObjectURL(file);link.download=d.action==='export-renderer'?'visual-learning-object.json':withEvents?'understanding-lab-records.json':'understanding-lab-objects.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);break}
case 'import':$('#import-file').click();break;
}});
document.addEventListener('click',e=>{const anchor=e.target.closest('#drawing [data-anchor]');if(!anchor||stage==='predict')return;activeAnchor=anchor.dataset.anchor;noteText='';noteParent=null;memory=null;clearAI();render();$('#note')?.focus();});
document.addEventListener('input',e=>{if(e.target.id==='note')noteText=e.target.value.slice(0,800);if(e.target.id==='time'){stopPlay();time=Number(e.target.value);redrawWater();const p=$('[data-action="play"]');if(p)p.textContent='播放 6 秒';}if(e.target.id==='recall'){recallText=e.target.value;const b=$('[data-action="save"]');if(b)b.disabled=!recallText.trim()}});
data.topics.forEach(M.validate);
$('#foot').textContent=u.noAI+' '+u.privacy;
$('#foot').insertAdjacentHTML('afterend','<div class="termrow"><button type="button" data-action="export-objects">仅导出 Learning Objects</button><button type="button" data-action="export-renderer">导出本课到视觉学习格式</button><button type="button" data-action="import">导入本地记录</button><input id="import-file" class="hidden" type="file" accept=".json,application/json"></div><p id="import-status" role="status"></p>');
$('#import-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>2_000_000)throw Error('too big');const incoming=L.normalizeImported(JSON.parse(await file.text()),new Set(data.topics.map(t=>'demo/'+t.id)));const before=events.length;events=L.appendUnique(events,incoming);let msg='导入 '+(events.length-before)+' 条来源未验证的记录。';try{localStorage.setItem('understanding-lab.events',JSON.stringify(events));}catch{msg+=u.notSaved;}$('#import-status').textContent=msg;render();}catch{$('#import-status').textContent='无法导入：文件过大或格式不受支持。';}finally{e.target.value='';}});
render();
})();
