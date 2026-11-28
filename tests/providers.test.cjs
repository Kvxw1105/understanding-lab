const test=require('node:test'),a=require('node:assert/strict');const {topics}=require('../src/content.json');
const tutor='{"plain":"固定电阻，电压改变时电流也改变。","technical":"I = U/R","reference_ids":["r1"]}';
test('three adapters use the respective payload and validate output',async()=>{
 const P=await import('../lib/providers.mjs');
 for(const [kind,shape] of Object.entries({openai:{choices:[{message:{content:tutor}}]},anthropic:{content:[{type:'text',text:tutor}]},ollama:{message:{content:tutor}}})){
   const conf=P.configuration({ULAB_PROVIDER:kind,ULAB_MODEL:'test-model',ULAB_API_KEY:'mock-key'});
   const val=await P.runTutor(conf,topics[1],{kind:'retell',text:'synthetic'},{fetcher:async (url,init)=>{
     const body=JSON.parse(init.body); a.equal(body.model,'test-model');a.equal(init.redirect,'error');a.ok(JSON.stringify(body).includes('synthetic'));
     if(kind==='anthropic'){a.match(url,/\/messages$/);a.ok(body.system);a.equal(init.headers['x-api-key'],'mock-key');}
     if(kind==='ollama'){a.match(url,/\/api\/chat$/);a.equal(body.stream,false);}
     if(kind==='openai')a.match(url,/\/chat\/completions$/);
     return Response.json(shape);
   }});
   a.equal(val.evidence[0],topics[1].scope);a.ok(val.provenance.includes('not_semantically_verified'));
 }
});
test('malformed model output, rate limit, timeout and insecure remote configuration fail closed',async()=>{
 const P=await import('../lib/providers.mjs');
 a.throws(()=>P.configuration({ULAB_PROVIDER:'openai',ULAB_MODEL:'test',ULAB_BASE_URL:'http://example.org'}));
 a.throws(()=>P.normalizeTutor('{"plain":"a","technical":"b","reference_ids":["r99"]}',topics[0]));
 const conf={...P.configuration({ULAB_PROVIDER:'ollama',ULAB_MODEL:'test'}),timeout:15};
 const args={kind:'retell',text:'synthetic'};
 await a.rejects(P.runTutor(conf,topics[0],args,{fetcher:async()=>new Response('{}',{status:429})}),{code:'rate_limit'});
 let keep;try{keep=setTimeout(()=>{},50);await a.rejects(P.runTutor(conf,topics[0],args,{fetcher:async(_u,init)=>new Promise((_res,reject)=>init.signal.addEventListener('abort',()=>reject(init.signal.reason),{once:true}))}),{code:'timeout'});}finally{clearTimeout(keep);}
});
test('local server verifies origin, settings availability and anchor scope',async()=>{
 const {createLabServer}=await import('../server.mjs');
 const server=await createLabServer({env:{}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 const body={kind:'followup',topic:'circuit',anchor:'voltage',text:'test'};
 const post=(origin,extra={})=>fetch(url+'/api/tutor',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({...body,...extra})});
 try{a.equal((await post('https://example.org')).status,403);a.equal((await post(url,{anchor:'unknown'})).status,400);a.equal((await post(url)).status,503);a.equal((await fetch(url+'/')).status,200);}
 finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
});
test('material draft sends only normalized source and renders as a reviewable proposal',async()=>{
 const P=await import('../lib/providers.mjs');
 const source='第一行是确定的教学事实。第二行说清关系以及它的适用条件。';
 const shape={title:'合成关系',nodes:[{id:'a',label:'前提',step:1},{id:'b',label:'现象',step:2}],edges:[{from:'a',to:'b',label:'触发',step:2,refs:[2]}],steps:Array.from({length:3},()=>({plain:'按来源解释',technical:'限定条件',refs:[1]})),recall:'再解释一次'};
 const conf=P.configuration({ULAB_PROVIDER:'ollama',ULAB_MODEL:'test'});
 const result=await P.runDraft(conf,source,{fetcher:async(_,init)=>{a.ok(init.body.includes('第一行'));return Response.json({message:{content:JSON.stringify(shape)}})}});
 a.equal(result.status,'model_draft_not_verified');a.equal(result.lines.length,2);
 await a.rejects(P.runDraft(conf,source,{fetcher:async()=>Response.json({message:{content:JSON.stringify({...shape,edges:[{...shape.edges[0],refs:[999]}]})}})}),{code:'invalid_output'});
});
