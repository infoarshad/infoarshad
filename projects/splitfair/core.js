(function (root) {
  'use strict';
  function parseMoney(input) {
    const s = String(input).trim();
    if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(s)) throw Error('Enter an amount between 0.01 and 99999999.99, with at most two decimals.');
    const [whole, fraction = ''] = s.split('.');
    const minor = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
    if (!minor) throw Error('Amount must be positive.');
    return minor;
  }
  function calculate(names, expenses) {
    if (!Array.isArray(names) || names.length < 2 || names.length > 50 || new Set(names).size !== names.length || names.some(n => typeof n !== 'string' || !n.trim())) throw Error('Use 2 to 50 unique participant names.');
    if (!Array.isArray(expenses) || expenses.length > 1000) throw Error('Use up to 1000 expenses.');
    const balances = new Map(names.map(n => [n, 0]));
    let total = 0;
    for (const [expenseIndex,e] of expenses.entries()) {
      if (!balances.has(e.payer) || !Number.isSafeInteger(e.minor) || e.minor < 1 || e.minor > 9999999999) throw Error('Invalid expense.');
      total += e.minor;
      balances.set(e.payer, balances.get(e.payer) + e.minor);
      const base = Math.floor(e.minor / names.length);
      const remainder = e.minor % names.length;
      // Rotate remainder allocation per expense to avoid always charging the same person.
      const offset = expenseIndex % names.length;
      names.forEach((name, i) => balances.set(name, balances.get(name) - base - (((i + names.length - offset) % names.length) < remainder ? 1 : 0)));
    }
    const debtors = [], creditors = [];
    for (const [name, balance] of balances) {
      if (balance < 0) debtors.push({name, amount:-balance});
      if (balance > 0) creditors.push({name, amount:balance});
    }
    debtors.sort((a,b)=>b.amount-a.amount); creditors.sort((a,b)=>b.amount-a.amount);
    const payments=[]; let d=0,c=0;
    while(d<debtors.length && c<creditors.length){
      const amount=Math.min(debtors[d].amount,creditors[c].amount);
      payments.push({from:debtors[d].name,to:creditors[c].name,minor:amount});
      debtors[d].amount-=amount;creditors[c].amount-=amount;
      if (!debtors[d].amount) d++; if (!creditors[c].amount) c++;
    }
    return {total, balances:[...balances].map(([name,minor])=>({name,minor})),payments};
  }
  const api={parseMoney,calculate};
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.SplitFair=api;
})(typeof globalThis!=='undefined'?globalThis:this);
