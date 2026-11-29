const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const code = fs.readFileSync(path.join(__dirname,'vmix-command.html'),'utf8').match(/<script>([\s\S]+)<\/script>/)[1];
(async () => {
 const events = ['do_or_die','super_tackle','timeout','clear','last_5_min','last_4_min','last_3_min','last_2_min','last_1_min'];
 for (const action of [...events,'last_5_min','last_1_min']) {
  const status = {};
  let calls = 0;
  vm.runInNewContext(code,{document:{getElementById:()=>status},location:{search:'?action='+action,pathname:'/vmix-command.html'},history:{replaceState(){}},URLSearchParams,fetch:async(url,opts)=>{
   calls++;
   assert.equal(url,action==='clear'?'/api/clear':'/api/trigger');
   assert.equal(opts.method,'POST');
   assert.deepEqual(JSON.parse(opts.body),action==='clear'?{}:{type:action});
   return {ok:true,json:async()=>({ok:true})};
  }});
  await new Promise(setImmediate);
  assert.equal(calls,1); assert.match(status.textContent,/^Sent:/);
 }
 for (let n=1;n<=5;n++) {
  const script=fs.readFileSync(path.join(__dirname,'../vMix-Scripts',`Kabaddi_Last${n}Min.vb.txt`),'utf8');
  assert.ok(script.includes(`/api/trigger`)); assert.ok(script.includes(`{""type"":""last_${n}_min""}`));
 }
 console.log('PASS: all nine browser commands, repeated countdown commands, five new VB.NET payloads.');
})().catch(e=>{console.error(e);process.exitCode=1;});
