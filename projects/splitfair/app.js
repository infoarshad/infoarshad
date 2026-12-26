'use strict';
const $=id=>document.getElementById(id);
let state={names:[],expenses:[],currency:'INR'};
try{const saved=JSON.parse(localStorage.getItem('splitfair:v1'));if(saved&&['INR','USD','EUR','GBP'].includes(saved.currency)){SplitFair.calculate(saved.names,saved.expenses);state=saved;}}catch{}
function save(){try{localStorage.setItem('splitfair:v1',JSON.stringify(state));}catch{}}
function money(n){return new Intl.NumberFormat('en',{style:'currency',currency:state.currency}).format(n/100)}
function el(tag,text){const e=document.createElement(tag); if(text!==undefined)e.textContent=text;return e}
function table(target,heads,rows){target.replaceChildren();if(!rows.length){target.append(el('p','Nothing to show yet.'));return}const t=el('table'),thead=el('thead'),tr=el('tr');heads.forEach(h=>tr.append(el('th',h)));thead.append(tr);t.append(thead);const body=el('tbody');rows.forEach(row=>{const tr=el('tr');row.forEach(value=>{const cell=el('td');if(value instanceof Node)cell.append(value);else cell.textContent=value;tr.append(cell)});body.append(tr)});t.append(body);target.append(t)}
function render(){
  const selected=$('payer').value;$('payer').replaceChildren(...state.names.map(n=>{const o=el('option',n);o.value=n;return o}));if(state.names.includes(selected))$('payer').value=selected;$('add').disabled=state.names.length<2;
  $('currency').value=state.currency;$('names').value=state.names.join(', ');
  table($('expense-list'),['Expense','Paid by','Amount',''],state.expenses.map((e,i)=>{const b=el('button','Remove');b.className='secondary small';b.addEventListener('click',()=>{state.expenses.splice(i,1);save();render()});return [e.description,e.payer,money(e.minor),b]}));
  const result=state.names.length>=2?SplitFair.calculate(state.names,state.expenses):{total:0,balances:[],payments:[]};
  $('total').textContent=money(result.total);
  table($('settlements'),['Pays','Receives','Amount'],result.payments.map(p=>[p.from,p.to,money(p.minor)]));
  table($('balances'),['Participant','Net'],result.balances.map(b=>[b.name,b.minor===0?'Settled':money(Math.abs(b.minor))+(b.minor>0?' receives':' owes')]));
  $('export').disabled=state.names.length<2;
  save();
}
$('group').addEventListener('submit',event=>{event.preventDefault();$('group-error').textContent='';try{const names=$('names').value.split(',').map(s=>s.trim()).filter(Boolean);SplitFair.calculate(names,[]);if(state.expenses.length&&!confirm('Replace this group and clear existing expenses?'))return;state={names,expenses:[],currency:$('currency').value};render()}catch(e){$('group-error').textContent=e.message}});
$('expense').addEventListener('submit',event=>{event.preventDefault();$('expense-error').textContent='';try{const expense={description:$('description').value.trim(),payer:$('payer').value,minor:SplitFair.parseMoney($('amount').value)};if(!expense.description)throw Error('Enter a description.');SplitFair.calculate(state.names,[...state.expenses,expense]);state.expenses.push(expense);$('description').value='';$('amount').value='';render();$('description').focus()}catch(e){$('expense-error').textContent=e.message}});
$('sample').addEventListener('click',()=>{if(state.expenses.length&&!confirm('Replace existing expenses with the example?'))return;state={names:['Asha','Dev','Mira'],currency:'INR',expenses:[{description:'Hotel',payer:'Asha',minor:360000},{description:'Meals',payer:'Dev',minor:90000},{description:'Taxi',payer:'Mira',minor:60000}]};render()});
$('clear').addEventListener('click',()=>{if(confirm('Clear this group and expenses?')){state={names:[],expenses:[],currency:'INR'};render()}});
$('export').addEventListener('click',()=>{const r=SplitFair.calculate(state.names,state.expenses);const text=['SplitFair settlement summary', 'Currency: '+state.currency,'Total: '+money(r.total),'','Expenses',...state.expenses.map(e=>e.description+': '+e.payer+' paid '+money(e.minor)),'','Payments',...r.payments.map(p=>p.from+' pays '+p.to+' '+money(p.minor))].join('\n');const url=URL.createObjectURL(new Blob([text],{type:'text/plain'}));const a=el('a');a.href=url;a.download='splitfair-summary.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
render();
