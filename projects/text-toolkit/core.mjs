export function lines(text) { return text.replace(/\r\n?/g,"\n").split("\n"); }
export function dedup(text, ignoreCase=false) {
  const seen=new Set();
  return lines(text).filter(l=>{const k=ignoreCase?l.toLocaleLowerCase():l;if(seen.has(k))return false;seen.add(k);return true;}).join("\n");
}
export function sortLines(text, descending=false) {
  const ls=lines(text);
  const collator=new Intl.Collator(undefined,{numeric:true,sensitivity:"variant"});
  return ls.sort((a,b)=>descending?collator.compare(b,a):collator.compare(a,b)).join("\n");
}
export function normalizeWhitespace(text) {
 return lines(text).map(l=>l.replace(/[^\S\n]+/gu," ").trim()).join("\n").trim();
}
export function replaceLiteral(text,find,replacement) {
 if(find==="") throw Error("Enter text to find.");
 return text.split(find).join(replacement);
}
export function stats(text) {
  const normalized=text.replace(/\r\n?/g,"\n");
  const segmenter=typeof Intl.Segmenter==="function"?new Intl.Segmenter(undefined,{granularity:"word"}):null;
  const words=segmenter?[...segmenter.segment(normalized)].filter(s=>s.isWordLike).length:(normalized.match(/[\p{L}\p{N}]+/gu)||[]).length;
  return {words,characters:[...normalized].length,nonWhitespace:[...normalized].filter(c=>!(/\s/u.test(c))).length,lines:normalized===""?0:normalized.split("\n").length};
}
