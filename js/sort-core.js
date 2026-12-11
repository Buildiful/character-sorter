/* Character Sorter — deterministic, lossless ordering of visible graphemes. */
((root)=>{
'use strict';
const LIMIT=2000;
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('en',{granularity:'grapheme'}):null;
const graphemes=text=>segmenter?Array.from(segmenter.segment(text),x=>x.segment):Array.from(text);
const collator=new Intl.Collator('en',{usage:'sort',sensitivity:'base',ignorePunctuation:false,numeric:false});
const variant=new Intl.Collator('en',{usage:'sort',sensitivity:'variant',caseFirst:'upper',ignorePunctuation:false,numeric:false});
const visible=g=>!/^[\p{White_Space}\p{Cc}\p{Cf}]+$/u.test(g);
const category=g=>/\p{L}/u.test(g)?0:/\p{N}/u.test(g)?1:/\p{P}/u.test(g)?2:3;
function codepointCompare(a,b){const x=Array.from(a,c=>c.codePointAt(0)),y=Array.from(b,c=>c.codePointAt(0));for(let i=0;i<Math.min(x.length,y.length);i++)if(x[i]!==y[i])return x[i]-y[i];return x.length-y.length;}
const alphabet=(a,b)=>category(a)-category(b)||collator.compare(a,b)||variant.compare(a,b)||codepointCompare(a,b);
function sort(text,mode='alphabetical',symbols=true){
 const chars=graphemes(text).filter(c=>visible(c)&&(symbols||category(c)===0));
 const counts=new Map();for(const c of chars)counts.set(c,(counts.get(c)||0)+1);
 const compare=mode==='unicode'?codepointCompare:mode==='frequency'?(a,b)=>counts.get(b)-counts.get(a)||alphabet(a,b):mode==='reverse'?(a,b)=>category(a)-category(b)||-collator.compare(a,b)||variant.compare(a,b)||codepointCompare(a,b):alphabet;
 return [...counts.keys()].sort(compare).flatMap(c=>Array(counts.get(c)).fill(c));
}
const api={LIMIT,graphemes,sort,visible,category};if(typeof module==='object'&&module.exports)module.exports=api;else root.CharacterSort=api;
})(typeof globalThis!=='undefined'?globalThis:this);
