(function (root) {
'use strict';
const VERSION='0.2.0', id=/^[a-z0-9][a-z0-9_-]{0,39}$/;
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function tank(state, seconds) {
  const i=Number(state.inflow),o=Number(state.outflow);
  if (![1,3].includes(i)||![1,3].includes(o)||!Number.isInteger(seconds)||seconds<0||seconds>6) throw Error('Unsupported tank state');
  return Array.from({length:seconds+1},(_,t)=>clamp(4+(i-o)*t,0,10));
}
const WATER_SCENE=Object.freeze({
  nodes:[{id:'inflow',x:51,y:60,step:1},{id:'stock',x:180,y:153,step:1},{id:'outflow',x:307,y:113,step:2},{id:'boundary',x:180,y:216,step:3}],
  edges:[{id:'fill',from:'inflow',to:'stock',step:1},{id:'drain',from:'stock',to:'outflow',step:2}]
});
function assertGraph(graph) {
  const nodes=new Set(), edges=new Set();
  if (!graph||!Array.isArray(graph.nodes)||!Array.isArray(graph.edges)||!graph.nodes.length||graph.nodes.length>16||graph.edges.length>24) throw Error('Invalid scene graph');
  for(const {id:k,x,y,step} of graph.nodes){
    if(typeof k!=='string'||!id.test(k)||nodes.has(k)||!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>360||y<0||y>300||![1,2,3].includes(step))throw Error('Invalid scene node');
    nodes.add(k);
  }
  for(const {id:k,from,to,step} of graph.edges){
    if(typeof k!=='string'||!id.test(k)||edges.has(k)||!nodes.has(from)||!nodes.has(to)||from===to||![1,2,3].includes(step))throw Error('Invalid scene edge');
    edges.add(k);
  }
  return graph;
}
assertGraph(WATER_SCENE);
function counterfactual(topic,state,key,value,model) {
  const control=topic.vars.find(v=>v.id===key);
  if(!control||!control.options.some(o=>o.value===value)||state[key]===value)throw Error('Change exactly one variable');
  const before={...state},after={...state,[key]:value};
  return {key,before,after,held:topic.vars.filter(v=>v.id!==key).map(v=>({id:v.id,label:v.label,value:v.options.find(o=>o.value===before[v.id]).label})),from:model.outcome(topic,before),to:model.outcome(topic,after)};
}
const normal=s=>s.normalize('NFKC').toLowerCase().replace(/[\s，、,:：()（）“”"']/g,'');
function scanRetell(topic,raw){
  if(typeof raw!=='string'||!raw.trim()||raw.length>2000)throw Error('Retell must contain 1–2000 characters');
  // Split complete statements, keeping commas so short cause phrases survive normalization.
  const clauses=raw.match(/[^。！!？?；;\n.]+[。！!？?；;.]?/gu)||[];
  return topic.relations.map(r=>{
    const matched=[];
    for(const sentence of clauses){
      const value=normal(sentence), hit=(patterns)=>patterns.some(p=>value.includes(normal(p)));
      const uncertain=/[“”「」『』]|例如|有人说|错误说法|如果有人|我不确定|不知道|可能|也许|或许|并非|并不是|不是说|不能说|错误的是|这是错误|不对|是不是|我猜|未必|难道|？|\?/.test(sentence);
      if(hit(r.yes))matched.push({signal:uncertain?'unclear':'aligned',quote:sentence.trim()});
      if(hit(r.no))matched.push({signal:uncertain?'unclear':'conflict',quote:sentence.trim()});
    }
    const kinds=new Set(matched.map(m=>m.signal));
    let state=kinds.size===1?[...kinds][0]:kinds.size?'unclear':'unobserved';
    // A phrase mentioning a direction without its control condition is not a complete explanation.
    if(state==='aligned' && topic.id==='circuit'){
      const fixed=r.id==='volts'?/固定电阻|电阻不变|同一电阻|电阻一定|电阻相同|保持电阻不变|定阻/ : /固定电压|电压不变|同一电压|电压一定|电压相同|保持电压不变|定压/;
      if(!matched.some(m=>fixed.test(normal(m.quote))))state='unqualified';
    }
    return {id:r.id,from:r.from,to:r.to,label:r.label,rule:r.rule,state,evidence:matched.length?[...new Set(matched.map(m=>m.quote))].slice(0,3):[]};
  });
}
function sourceRef(topic){return {id:topic.id,version:topic.revision??topic.id+'@legacy',citation:topic.source,scope:topic.scope};}
function learningObject(topic,events=[]){
  const ref=sourceRef(topic), records=events.filter(e=>e.object_id==='demo/'+topic.id);
  return {schema_version:VERSION,object_id:'demo/'+topic.id,title:topic.title,source_refs:[ref],
    explanation:{plain:topic.steps.map(s=>s.plain),technical:topic.steps.map(s=>s.formal)},
    relations:topic.relations.map(({id,from,to,label,rule})=>({id,from,to,label,rule})),
    steps:topic.steps.map(({title,focus})=>({title,anchor_id:focus})),
    recall:{prompt:topic.recall},handoff:{
      understand:{evidence_ids:records.filter(e=>e.kind==='prediction'||e.kind==='retell').map(e=>e.event_id)},
      remember:{term_names:topic.terms.map(t=>t.name)},retrieve:{prompt:topic.recall,cue:'closed_scene'},
      output:{task:'解释关系并说明成立条件',assessment:'not_certified'}
    }};
}
function bundle(topics,events,include=true){return {schema_version:VERSION,kind:'understanding-lab-export',
  objects:topics.map(t=>learningObject(t,include?events:[])),events:include?events:[]};}
function normalizeImported(raw,topicIds){
  if(!raw || !Array.isArray(raw.events)||raw.events.length>5000||!['0.1.0',VERSION].includes(raw.schema_version))throw Error('Unsupported export');
  const out=[], seen=new Set();
  const fields=['variables','answer','correct','expected','raw_answer','question','anchor_id','parent_id','prompt_level','assessment','related_to','changes','revision','text'];
  for(const e of raw.events){
    if(!e || typeof e.event_id!=='string'||e.event_id.length>90||!topicIds.has(e.object_id)||!['prediction','retell','followup','transfer','counterfactual'].includes(e.kind)||!Number.isFinite(Date.parse(e.at))||seen.has(e.event_id))continue;
    const row={schema_version:VERSION,event_id:e.event_id,object_id:e.object_id,kind:e.kind,at:e.at,policy:'understanding-lab/imported_unverified',origin:'imported_unverified',source_version: typeof e.source_version==='string'?e.source_version.slice(0,300):''};
    for(const k of fields)if(has(e,k)&&JSON.stringify(e[k])?.length<=6500&&(!['text','raw_answer','question','anchor_id','parent_id','revision'].includes(k)||e[k]===null||typeof e[k]==='string'))row[k]=e[k];
    row.assessment='imported_unverified';
    out.push(row);seen.add(e.event_id);
  }
  return out;
}
function appendUnique(base,extra){const known=new Set(base.map(e=>e.event_id));return [...base,...extra.filter(e=>{if(known.has(e.event_id))return false;known.add(e.event_id);return true})];}
function rendererProjection(topic){
 const terms=[...new Set(topic.relations.flatMap(r=>[r.from,r.to]))];
 const lookup=Object.fromEntries(terms.map((n,i)=>[n,'n'+(i+1)]));
 return {schema_version:'0.1.0',id:'demo/'+topic.id,title:topic.title,
  raw:{sources:[sourceRef(topic)]},content:{truth:topic.relations.map(r=>r.rule),
   relations:[{type:topic.id==='mortgage'?'compare':'cause',nodes:terms.map(n=>({id:lookup[n],label:n})),edges:topic.relations.map(r=>({from:lookup[r.from],to:lookup[r.to],label:r.label}))}],
   exam_tasks:[{prompt:topic.recall,action:'retell'}]},
  render:{mode:'first-learning',prompt:topic.recall},
  policy:{id:'understanding-lab/projection-only',certifies_mastery:false}};
}
function sourceLines(text) {
 if(typeof text!=='string'||text.trim().length<20||text.length>6500)throw Error('Source must contain 20–6500 characters');
 return text.trim().split(/(?<=[。！？!?])|\n/u).map(x=>x.trim()).filter(Boolean).slice(0,36);
}
function cleanDraft(raw,source){
 const lines=sourceLines(source), str=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
 if(!raw||!str(raw.title,70)||!Array.isArray(raw.nodes)||raw.nodes.length<2||raw.nodes.length>6||!Array.isArray(raw.edges)||raw.edges.length>10||!Array.isArray(raw.steps)||raw.steps.length!==3||!str(raw.recall,150))throw Error('Invalid draft');
 const refs=v=>Array.isArray(v)&&v.length>0&&v.length<=3&&v.every(i=>Number.isInteger(i)&&i>=1&&i<=lines.length);
 const keys=new Map();
 const nodes=raw.nodes.map(n=>{if(!n||typeof n.id!=='string'||!id.test(n.id)||keys.has(n.id)||!str(n.label,28)||![1,2,3].includes(n.step))throw Error('Invalid draft node');const v={id:n.id,label:n.label,step:n.step};keys.set(v.id,v);return v;});
 const edges=raw.edges.map(e=>{if(!e||!keys.has(e.from)||!keys.has(e.to)||e.from===e.to||!str(e.label,28)||![1,2,3].includes(e.step)||e.step<Math.max(keys.get(e.from).step,keys.get(e.to).step)||!refs(e.refs))throw Error('Invalid draft edge');return {from:e.from,to:e.to,label:e.label,step:e.step,refs:[...new Set(e.refs)]};});
 if(!edges.length)throw Error('At least one sourced relationship required');
 const steps=raw.steps.map(x=>{if(!x||!str(x.plain,150)||!str(x.technical,150)||!refs(x.refs))throw Error('Invalid draft step');return {plain:x.plain,technical:x.technical,refs:[...new Set(x.refs)]};});
 return {title:raw.title,nodes,edges,steps,recall:raw.recall,lines,status:'model_draft_not_verified'};
}
const api={VERSION,tank,WATER_SCENE,assertGraph,counterfactual,scanRetell,sourceRef,learningObject,bundle,rendererProjection,sourceLines,cleanDraft,normalizeImported,appendUnique};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Lab=api;
})(globalThis);
