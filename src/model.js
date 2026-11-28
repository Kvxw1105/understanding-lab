/* Declarative, source-locked rule engine. No eval, remote code, or model-generated HTML. */
(function(root){
  'use strict';
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  function defaults(topic){return Object.fromEntries(topic.vars.map(v=>[v.id,v.default]));}
  function outcome(topic,state){
    if(Object.keys(state).length!==topic.vars.length)throw Error('Unknown/missing variable');
    for(const v of topic.vars)if(!own(state,v.id)||!v.options.some(o=>o.value===state[v.id]))throw Error('Invalid variable: '+v.id);
    const matches=topic.rules.filter(r=>Object.keys(r.when).length===topic.vars.length&&Object.entries(r.when).every(([k,v])=>own(state,k)&&state[k]===v));
    if(matches.length!==1)throw Error('Expected one rule, got '+matches.length);
    return matches[0];
  }
  function predict(topic,state,answer){if(!topic.choices.some(x=>x.id===answer))throw Error('Invalid prediction');return {answer,correct:answer===outcome(topic,state).answer,expected:outcome(topic,state).answer};}
  function visible(range,step){if(!range)return true;const m=/^(\d+)(?:-(\d+))?$/.exec(range);if(!m)return false;return step>=Number(m[1])&&(!m[2]||step<=Number(m[2]));}
  function validate(topic){
    if(!topic.id||!topic.source||!topic.scope||!topic.recall||!topic.steps.length)throw Error('Incomplete lesson');
    if(new Set(topic.vars.map(x=>x.id)).size!==topic.vars.length)throw Error('Duplicate variable');
    if(new Set(topic.choices.map(x=>x.id)).size!==topic.choices.length)throw Error('Duplicate choice');
    for(const v of topic.vars){if(new Set(v.options.map(x=>x.value)).size!==v.options.length)throw Error('Duplicate option');if(!v.options.some(x=>x.value===v.default))throw Error('Bad default');}
    let states=[{}];for(const v of topic.vars)states=states.flatMap(s=>v.options.map(x=>({...s,[v.id]:x.value})));
    for(const s of states){const r=outcome(topic,s);if(!topic.choices.some(c=>c.id===r.answer)||!r.plain||!r.formal||!r.constant)throw Error('Incomplete rule');}
    if(states.length!==topic.rules.length)throw Error('Unreachable or duplicate rule');return states.length;
  }
  function event(topic,kind,payload){return {schema_version:'0.1.0',event_id:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),object_id:'demo/'+topic.id,source_version:topic.source,at:new Date().toISOString(),kind,policy:'understanding-lab/demo-0.1',...payload};}
  const api={defaults,outcome,predict,visible,validate,event};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.UnderstandingModel=api;
})(globalThis);
