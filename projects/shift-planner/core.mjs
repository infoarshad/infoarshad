const DAY = 1440;
export function validDate(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t = Date.parse(d+"T00:00:00Z");
  return Number.isFinite(t) && new Date(t).toISOString().slice(0,10)===d;
}
function minutes(t) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) throw Error("Enter a valid time.");
  const [h,m]=t.split(":").map(Number); return h*60+m;
}
export function shiftInfo(s) {
  if (!validDate(s.date)) throw Error("Enter a valid date.");
  const start=minutes(s.start), finish=minutes(s.end);
  if(start===finish) throw Error("Start and end must differ.");
  const duration=(finish-start+DAY)%DAY;
  const b=Number(s.break);
  if (s.break==="" || !Number.isInteger(b) || b<0 || b>=duration) throw Error("Break must be a whole number of minutes smaller than the shift.");
  const absolute=Date.parse(s.date+"T00:00:00Z")/60000+start;
  return {...s, from:absolute,to:absolute+duration,gross:duration,paid:duration-b,overnight:finish<start};
}
export function weekStart(date) {
  if(!validDate(date)) throw Error("Invalid date.");
  const d=new Date(date+"T00:00:00Z");
  d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));
  return d.toISOString().slice(0,10);
}
export function analyze(shifts, week) {
  if(!validDate(week)|| weekStart(week)!==week) throw Error("Select a Monday.");
  const rows=shifts.map(shiftInfo).sort((a,b)=>a.from-b.from);
  const end=new Date(Date.parse(week+"T00:00:00Z")+7*86400000).toISOString().slice(0,10);
  const selected=rows.filter(s=>s.date>=week&&s.date<end);
  const conflicts=[];
  for(let i=0;i<rows.length;i++) for(let j=i+1;j<rows.length&&rows[j].from<rows[i].to;j++) {
    if(selected.includes(rows[i])||selected.includes(rows[j])) conflicts.push([rows[i].id,rows[j].id]);
  }
  return {rows:selected, conflicts, paid:selected.reduce((n,s)=>n+s.paid,0),gross:selected.reduce((n,s)=>n+s.gross,0)};
}
export function formatMinutes(n) {return `${Math.floor(n/60)}h ${String(n%60).padStart(2,"0")}m`;}
