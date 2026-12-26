import {shiftInfo,weekStart,analyze,formatMinutes} from "./core.mjs";
const $=id=>document.getElementById(id), key="arshad-shift-planner-v1";
function localDate(){const d=new Date(),p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate());}
let shifts=[];
try{
 const data=JSON.parse(localStorage.getItem(key)||"[]");
 if(Array.isArray(data)) shifts=data.filter(s=>{try{return typeof s.id==="string"&&!!shiftInfo(s)}catch{return false}});
}catch{}
$("date").value=localDate();$("week").value=weekStart(localDate());
function save(){try{localStorage.setItem(key,JSON.stringify(shifts));$("status").textContent="Saved locally."}catch{$("status").textContent="Local storage unavailable; export before closing."}}
function render(){
 const week=weekStart($("week").value), a=analyze(shifts,week), flagged=new Set(a.conflicts.flat());
 $("range").textContent="Week starting "+week;$("paid").textContent=formatMinutes(a.paid);$("gross").textContent=formatMinutes(a.gross);$("conflicts").textContent=a.conflicts.length;
 $("rows").replaceChildren();
 for(const s of a.rows){const tr=document.createElement("tr");for(const v of [s.date,(s.label||"Shift")+(flagged.has(s.id)?" ⚠ overlap":""),s.start+" – "+s.end+(s.overnight?" (+1 day)":""),s.break+"m",formatMinutes(s.paid)]){const td=document.createElement("td");td.textContent=v;tr.append(td);}
 const td=document.createElement("td"),btn=document.createElement("button");btn.textContent="Remove";btn.setAttribute("aria-label","Remove shift on "+s.date);btn.addEventListener("click",()=>{shifts=shifts.filter(x=>x.id!==s.id);save();render()});td.append(btn);tr.append(td);$("rows").append(tr);}
 $("empty").textContent=a.rows.length?"":"No shifts for this week yet.";
}
$("shift").addEventListener("submit",e=>{e.preventDefault();$("error").textContent="";try{const s={id:globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random(),date:$("date").value,start:$("start").value,end:$("end").value,break:Number($("break").value),label:$("label").value.trim()};shiftInfo(s);shifts.push(s);$("week").value=weekStart(s.date);save();render();$("label").value="";}catch(err){$("error").textContent=err.message}});
$("week").addEventListener("change",()=>{if($("week").value){$("week").value=weekStart($("week").value);render();}});
$("today").addEventListener("click",()=>{$("week").value=weekStart(localDate());render()});
function csvCell(v){let x=String(v);if(/^[=+\-@\t\r]/.test(x))x="'"+x;return '"'+x.replaceAll('"','""')+'"';}
$("export").addEventListener("click",()=>{const csv=[["Date","Label","Start","End","Break (mins)","Paid (mins)"],...shifts.map(s=>[s.date,s.label,s.start,s.end,s.break,shiftInfo(s).paid])].map(r=>r.map(csvCell).join(",")).join("\r\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="shifts.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
render();
