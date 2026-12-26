import {stats,dedup,sortLines,normalizeWhitespace,replaceLiteral} from "./core.mjs";
const $=id=>document.getElementById(id);let previous=null;
function render(){for(const [k,v] of Object.entries(stats($("text").value)))$(k).textContent=v.toLocaleString();$("undo").disabled=previous===null;}
function apply(fn, message){try{const value=$("text").value,next=fn(value);if(next!==value){previous=value;$("text").value=next;}$("status").textContent=next===value?"No changes needed.":message;render();}catch(e){$("status").textContent=e.message;}}
$("text").addEventListener("input",()=>{previous=null;render()});
$("dedup").onclick=()=>apply(t=>dedup(t,$("ignore").checked),"Duplicate lines removed.");
$("sort").onclick=()=>apply(sortLines,"Lines sorted A–Z.");
$("reverse").onclick=()=>apply(t=>sortLines(t,true),"Lines sorted Z–A.");
$("normalize").onclick=()=>apply(normalizeWhitespace,"Whitespace normalized.");
$("replace").onclick=()=>apply(t=>replaceLiteral(t,$("find").value,$("replacement").value),"Replacement complete.");
$("undo").onclick=()=>{if(previous!==null){$("text").value=previous;previous=null;$("status").textContent="Last edit undone.";render();}};
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText($("text").value);$("status").textContent="Copied.";}catch{$("text").focus();$("text").select();$("status").textContent="Clipboard unavailable; text selected. Press Ctrl+C or Cmd+C."}};
$("download").onclick=()=>{const url=URL.createObjectURL(new Blob([$("text").value],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="text-toolkit.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$("status").textContent="Text downloaded.";};
render();
