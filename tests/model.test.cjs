const test=require('node:test'),assert=require('node:assert/strict'),M=require('../src/model.js'),{topics}=require('../src/content.json');
const [law,physics]=topics;
test('all declared states have exactly one result',()=>{assert.equal(M.validate(law),2);assert.equal(M.validate(physics),4)});
test('mortgage gate does not invalidate contract',()=>{for(const [registered,answer] of [['no','notYet'],['yes','established']]){const r=M.outcome(law,{registered});assert.equal(r.answer,answer);assert.equal(r.constant,law.rules[0].constant)}});
test('Ohm law all combinations',()=>{for(const voltage of ['6','12'])for(const resistance of ['3','6'])assert.equal(M.outcome(physics,{voltage,resistance}).answer,String(Number(voltage)/Number(resistance)))});
test('invalid state and duplicate rules fail closed',()=>{assert.throws(()=>M.outcome(law,{registered:'unknown'}));assert.throws(()=>M.outcome(law,{registered:'yes',x:'y'}));assert.throws(()=>M.validate({...law,rules:[...law.rules,law.rules[0]]}))});
test('wrong prediction retains original choice',()=>{assert.deepEqual(M.predict(law,{registered:'no'},'invalid'),{answer:'invalid',correct:false,expected:'notYet'})});
test('progressive SVG compatibility',()=>{assert.equal(M.visible('2-3',1),false);assert.equal(M.visible('2-3',2),true);assert.equal(M.visible('2-3',4),false);assert.equal(M.visible('2',10),true)});
test('actual retell remains pending, not a fabricated score',()=>{const e=M.event(law,'retell',{raw_answer:'test fixture',assessment:'pending_human_or_ai'});assert.equal(e.assessment,'pending_human_or_ai');assert.equal(e.object_id,'demo/mortgage');assert.ok(e.event_id)});
