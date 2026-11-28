const test=require('node:test'),a=require('node:assert/strict'),L=require('../src/lab.js'),M=require('../src/model.js');
const {topics}=require('../src/content.json'),[law,circuit,water]=topics;
test('water stock clamps at capacity and no negative water',()=>{
 for(const i of ['1','3'])for(const o of ['1','3']){
   const view=L.tank({inflow:i,outflow:o},6);
   a.equal(view[0],4);a.equal(view[1],4+Number(i)-Number(o));a.equal(view.length,7);a.ok(view.every(x=>x>=0&&x<=10));
 }
 a.deepEqual(L.tank({inflow:'3',outflow:'1'},6),[4,6,8,10,10,10,10]);
 a.deepEqual(L.tank({inflow:'1',outflow:'3'},6),[4,2,0,0,0,0,0]);
 a.equal(M.validate(water),4);a.throws(()=>L.tank({inflow:'3',outflow:'1'},10));
});
test('bounded typed scene requires stable endpoints',()=>{
 a.equal(L.assertGraph(L.WATER_SCENE),L.WATER_SCENE);
 a.throws(()=>L.assertGraph({nodes:L.WATER_SCENE.nodes,edges:[{id:'bad',from:'stock',to:'imaginary',step:1}]}));
});
test('one-variable counterfactual holds other variable',()=>{
 const old={voltage:'6',resistance:'3'}, diff=L.counterfactual(circuit,old,'voltage','12',M);
 a.equal(diff.from.answer,'2');a.equal(diff.to.answer,'4');a.equal(diff.held[0].id,'resistance');
 a.equal(old.voltage,'6');a.throws(()=>L.counterfactual(circuit,old,'anything','12',M));
});
test('retell quotes are verbatim, separates contrary claim and hidden condition',()=>{
 const raw='固定电阻，电压越高电流越大。电阻越大电流越大。';
 const signals=L.scanRetell(circuit,raw);
 a.deepEqual(signals.map(r=>r.state),['aligned','conflict']);
 a.ok(signals.flatMap(r=>r.evidence).every(q=>raw.includes(q)));
 a.equal(L.scanRetell(circuit,'电压越高电流越大。')[0].state,'unqualified');
 a.equal(L.scanRetell(circuit,'电阻越大电流越大吗？')[1].state,'unclear');
 a.equal(L.scanRetell(circuit,'我没有提到它。')[0].state,'unobserved');
});
test('learning objects do not include raw evidence in content-only mode; imports never certify',()=>{
 const e=M.event(law,'retell',{raw_answer:'private marker'});
 a.ok(!JSON.stringify(L.bundle(topics,[e],false)).includes('private marker'));
 a.equal(L.learningObject(law,[e]).handoff.understand.evidence_ids[0],e.event_id);
 const norm=L.normalizeImported({schema_version:'0.1.0',events:[e,e]},new Set(['demo/mortgage']));
 a.equal(norm.length,1);a.equal(norm[0].assessment,'imported_unverified');a.equal(L.appendUnique([e],norm).length,1);
});
test('portable renderer projection has independent source, no learner state, and resolved edges',()=>{
 const x=L.rendererProjection(water), nodes=new Set(x.content.relations[0].nodes.map(n=>n.id));
 a.equal(x.render.mode,'first-learning');a.equal(x.raw.sources[0].version,water.revision);
 a.ok(x.content.relations[0].edges.every(e=>nodes.has(e.from)&&nodes.has(e.to)));a.ok(!Object.hasOwn(x,'events'));
});
test('draft gate preserves exact material and rejects unresolved or premature edges',()=>{
 const source='第一行给出明确可核验的材料和前提。第二行解释第一行的后续关系。';
 const raw={title:'校验',nodes:[{id:'a',label:'对象',step:1},{id:'b',label:'结果',step:2}],edges:[{from:'a',to:'b',label:'形成',step:2,refs:[1]}],steps:Array.from({length:3},()=>({plain:'人话',technical:'术语',refs:[2]})),recall:'描述关系'};
 const d=L.cleanDraft(raw,source);
 a.equal(d.lines[1],'第二行解释第一行的后续关系。');a.equal(d.status,'model_draft_not_verified');
 a.throws(()=>L.cleanDraft({...raw,edges:[{...raw.edges[0],step:1}]},source));
 a.throws(()=>L.cleanDraft({...raw,edges:[{...raw.edges[0],refs:[3]}]},source));
});
