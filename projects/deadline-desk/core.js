(function(root){
'use strict';
const DAY=86400000;
function dayNumber(value) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw Error('Choose a valid date.');
  const d=new Date(value+'T00:00:00Z');
  if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==value) throw Error('Choose a valid date.');
  return d.getTime()/DAY;
}
function plan(tasks, today, dailyHours) {
  const start=dayNumber(today);
  if(!Number.isFinite(dailyHours)||dailyHours<0.5||dailyHours>24) throw Error('Daily study capacity must be 0.5 to 24 hours.');
  if(!Array.isArray(tasks)||tasks.length>200)throw Error('Use up to 200 tasks.');
  const rows=tasks.map(t=>{
    const due=dayNumber(t.due), hours=Number(t.hours);
    if(!t.title||!Number.isFinite(hours)||hours<0.25||hours>500||!Number.isInteger(t.importance)||t.importance<1||t.importance>3)throw Error('Invalid task.');
    const days=due-start;
    const capacity=Math.max(1,days+1)*dailyHours;
    const pressure=hours/capacity;
    let level=days<0?'Overdue':days===0?'Due today':pressure>1?'At risk':days<=2?'Soon':'Planned';
    if(t.done) level='Complete';
    return {...t,days,pressure,level};
  }).sort((a,b)=>Number(!!a.done)-Number(!!b.done)||Number(b.days<0)-Number(a.days<0)||a.days-b.days||b.importance-a.importance||b.pressure-a.pressure);
  let cumulative=0;
  const ordered=rows.map(t=>{
    let conflict=false;
    if(!t.done){cumulative+=t.hours;conflict=cumulative>Math.max(0,t.days+1)*dailyHours;}
    return {...t,conflict};
  });
  const active=ordered.filter(t=>!t.done);
  return {rows:ordered,totalHours:active.reduce((sum,t)=>sum+t.hours,0),dueSoon:active.filter(t=>t.days<=2).length,atRisk:active.filter(t=>t.conflict).length};
}
const api={dayNumber,plan};if(typeof module==='object'&&module.exports)module.exports=api;else root.DeadlineDesk=api;
})(typeof globalThis!=='undefined'?globalThis:this);
