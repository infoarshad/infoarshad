const assert=require('node:assert/strict');
const {parseMoney,calculate}=require('./core.js');
assert.equal(parseMoney('20.01'),2001);assert.equal(parseMoney('3.5'),350);assert.throws(()=>parseMoney('1.001'));assert.throws(()=>parseMoney('-3'));assert.throws(()=>parseMoney('0'));
const names=['A','B','C'];let r=calculate(names,[{payer:'A',minor:1000}]);assert.equal(r.total,1000);assert.deepEqual(r.balances,[{name:'A',minor:666},{name:'B',minor:-333},{name:'C',minor:-333}]);assert.equal(r.payments.reduce((s,p)=>s+p.minor,0),666);
r=calculate(names,[{payer:'A',minor:1},{payer:'B',minor:1},{payer:'C',minor:1}]);assert.equal(r.payments.length,0);
assert.throws(()=>calculate(['A','A'],[]));assert.throws(()=>calculate(names,[{payer:'D',minor:100}]));
for(let i=1;i<100;i++){const r=calculate(names,[{payer:'A',minor:i},{payer:'B',minor:i*6+1},{payer:'C',minor:i*3+2}]);const b=new Map(r.balances.map(x=>[x.name,x.minor]));assert.equal([...b.values()].reduce((a,x)=>a+x,0),0);for(const p of r.payments){b.set(p.from,b.get(p.from)+p.minor);b.set(p.to,b.get(p.to)-p.minor);}assert.ok([...b.values()].every(x=>x===0));}
console.log('SplitFair: 99 reconciliation scenarios plus amount, rounding and validation assertions passed.');
