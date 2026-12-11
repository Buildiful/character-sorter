/* Character Sorter — local poster composition and print-resolution PDF. */
(()=>{
'use strict';
const core=window.CharacterSort,$=id=>document.getElementById(id),ui=Object.fromEntries(['source','count','sample','clear','message','sortOrder','includeSymbols','paper','background','originalColor','sortedColor','originalFont','sortedFont','reset','exportPdf','sortedCount','emptyPreview','demoPoster','emptyHint','poster'].map(id=>[id,$(id)]));
const demoText="Words become something new.";
const sample=`Shall I compare thee to a summer’s day?
Thou art more lovely and more temperate:
Rough winds do shake the darling buds of May,
And summer’s lease hath all too short a date;
Sometime too hot the eye of heaven shines,
And often is his gold complexion dimm’d;
And every fair from fair sometime declines,
By chance or nature’s changing course untrimm’d;
But thy eternal summer shall not fade,
Nor lose possession of that fair thou ow’st;
Nor shall Death brag thou wander’st in his shade,
When in eternal lines to time thou grow’st:
   So long as men can breathe or eyes can see,
   So long lives this, and this gives life to thee.`;
const fonts={serif:['Classic serif','Georgia,"Times New Roman",serif'],sans:['Modern sans','Arial,Helvetica,sans-serif'],mono:['Typewriter','"Courier New",Courier,monospace'],book:['Book serif','"Times New Roman",Times,serif'],humanist:['Humanist sans','Verdana,Geneva,sans-serif'],system:['System','system-ui,sans-serif']};
const defaults={paper:'a4',background:'#f7f3e8',originalColor:'#26332f',sortedColor:'#284c43',originalFont:'serif',sortedFont:'mono'};
const sizes={a4:[210*72/25.4,297*72/25.4],letter:[612,792]};
for(const el of [ui.originalFont,ui.sortedFont])for(const [key,[label]] of Object.entries(fonts)){const opt=document.createElement('option');opt.value=key;opt.textContent=label;el.append(opt);}
function reset(){for(const [id,val] of Object.entries(defaults))ui[id].value=val;}
reset();
let frame=0,busy=false,model=null;
const status=(text='')=>{ui.message.textContent=text;ui.message.hidden=!text;};
const track=name=>window.BuildifulAnalytics?.track(name);
function font(ctx,size,key){ctx.font=`${size}px ${fonts[key][1]}`;}
// Retain explicit line breaks; wrap long lines at spaces or grapheme boundaries.
function wrap(ctx,text,width){const result=[];for(const para of text.replace(/\r\n?/g,'\n').replace(/\t/g,'    ').split('\n')){
 let line='';for(const token of para.match(/\s+|\S+/gu)||[]){
 if(ctx.measureText(line+token).width<=width){line+=token;continue;}
 if(line){result.push(line.trimEnd());line='';}
 if(/^\s+$/u.test(token))continue;
 if(ctx.measureText(token).width<=width){line=token;continue;}
 for(const g of core.graphemes(token)){if(line&&ctx.measureText(line+g).width>width){result.push(line);line='';}line+=g;}
 }result.push(line);}
 return result;
}
function fitOriginal(ctx,text,width,height,key){
 let lo=.1,hi=30;for(let i=0;i<17;i++){const mid=(lo+hi)/2;font(ctx,mid,key);const lines=wrap(ctx,text,width);if(lines.length*mid*1.36<=height&&lines.every(x=>ctx.measureText(x).width<=width))lo=mid;else hi=mid;}
 font(ctx,lo,key);return {size:lo,lines:wrap(ctx,text,width),leading:lo*1.36};
}
function gridLayout(count,width,height){
 let best={step:0,cols:1,rows:count};for(let cols=1;cols<=count;cols++){const rows=Math.ceil(count/cols),step=Math.min(width/cols,height/rows,55);if(step>best.step+1e-7||(Math.abs(step-best.step)<1e-7&&cols*rows-count<best.cols*best.rows-count))best={step,cols,rows};}return best;
}
function draw(canvas,m,dpi){
 const [w,h]=sizes[m.paper],scale=dpi/72;canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);const ctx=canvas.getContext('2d',{alpha:false});ctx.scale(canvas.width/w,canvas.height/h);ctx.fillStyle=m.background;ctx.fillRect(0,0,w,h);
 const margin=42,gap=30,width=w-2*margin,available=h-2*margin-gap,topHeight=available*.46,bottomHeight=available-topHeight;
 const t=fitOriginal(ctx,m.text,width-8,topHeight-8,m.originalFont);font(ctx,t.size,m.originalFont);ctx.fillStyle=m.originalColor;ctx.textAlign='center';ctx.textBaseline='middle';
 const topY=margin+(topHeight-t.lines.length*t.leading)/2;for(let i=0;i<t.lines.length;i++)ctx.fillText(t.lines[i],w/2,topY+(i+.5)*t.leading);
 if(!m.sorted.length)return;
 const grid=gridLayout(m.sorted.length,width,bottomHeight),{cols,rows,step}=grid,x=(w-cols*step)/2,y=margin+topHeight+gap+(bottomHeight-rows*step)/2,base=step*.83;
 ctx.fillStyle=m.sortedColor;const metrics=new Map();
 for(let i=0;i<m.sorted.length;i++){const g=m.sorted[i];let v=metrics.get(g);if(!v){font(ctx,base,m.sortedFont);const mt=ctx.measureText(g);const inkWidth=(mt.actualBoundingBoxLeft||0)+(mt.actualBoundingBoxRight||0),inkHeight=(mt.actualBoundingBoxAscent||0)+(mt.actualBoundingBoxDescent||0),fit=Math.min(1,step*.90/Math.max(mt.width,inkWidth,1e-6),step*.88/Math.max(inkHeight,1e-6));v=base*fit;metrics.set(g,v);}font(ctx,v,m.sortedFont);ctx.fillText(g,x+(i%cols+.5)*step,y+(Math.floor(i/cols)+.5)*step);}
}
function read(){const text=ui.source.value,chars=core.graphemes(text);ui.count.value=`${chars.length.toLocaleString('en-US')} / ${core.LIMIT.toLocaleString('en-US')}`;const valid=chars.length<=core.LIMIT;ui.source.setAttribute('aria-invalid',String(!valid));const sorted=valid?core.sort(text,ui.sortOrder.value,ui.includeSymbols.checked):[];model={text,sorted,...Object.fromEntries(Object.keys(defaults).map(id=>[id,ui[id].value]))};ui.sortedCount.textContent=valid&&text?`${sorted.length.toLocaleString('en-US')} sorted`:'';ui.exportPdf.disabled=busy||!sorted.length;ui.poster.hidden=!sorted.length;ui.emptyPreview.hidden=!!sorted.length;
 if(!valid)status('Text exceeds the 2,000-character limit. Shorten it to continue.');else if(text&&!sorted.length)status('No characters match the current settings.');else if(!busy)status();
 if(sorted.length)draw(ui.poster,model,144);
 else {const showDemo=!text;ui.demoPoster.hidden=!showDemo;ui.emptyHint.textContent=showDemo?'Enter text to get started.':'No poster to preview.';
 if(showDemo)draw(ui.demoPoster,{...model,text:demoText,sorted:core.sort(demoText,ui.sortOrder.value,ui.includeSymbols.checked)},144);}}

function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(read);}
// Lossless RGB image in a single-page PDF. 300 dpi retains browser font rendering.
async function pdf(canvas,paper){const [w,h]=sizes[paper],{width:iw,height:ih}=canvas,rgba=canvas.getContext('2d').getImageData(0,0,iw,ih).data,rgb=new Uint8Array(iw*ih*3);for(let i=0,j=0;i<rgba.length;i+=4){rgb[j++]=rgba[i];rgb[j++]=rgba[i+1];rgb[j++]=rgba[i+2];}
 let pixels=rgb,filter='';if(typeof CompressionStream==='function'){pixels=new Uint8Array(await new Response(new Blob([rgb]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());filter='/Filter /FlateDecode ';}
 const enc=new TextEncoder(),parts=[],offsets=[0];let length=0;const add=v=>{const b=typeof v==='string'?enc.encode(v):v;parts.push(b);length+=b.length;},obj=(id,body)=>{offsets[id]=length;add(`${id} 0 obj\n${body}\nendobj\n`);},stream=(id,header,bytes)=>{offsets[id]=length;add(`${id} 0 obj\n<< ${header}/Length ${bytes.length} >>\nstream\n`);add(bytes);add('\nendstream\nendobj\n');};
 add('%PDF-1.4\n');add(new Uint8Array([37,226,227,207,211,10]));obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');obj(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w.toFixed(5)} ${h.toFixed(5)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);stream(4,`/Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 ${filter}`,pixels);stream(5,'',enc.encode(`q\n${w.toFixed(5)} 0 0 ${h.toFixed(5)} 0 0 cm\n/Im0 Do\nQ\n`));const xref=length;add('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<=5;i++)add(`${String(offsets[i]).padStart(10,'0')} 00000 n \n`);add(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);return new Blob(parts,{type:'application/pdf'});}
async function exportPoster(){if(busy)return;cancelAnimationFrame(frame);read();if(!model.sorted.length)return;const m=model;busy=true;ui.exportPdf.disabled=true;status('Preparing PDF…');try{const c=document.createElement('canvas');draw(c,m,300);const blob=await pdf(c,m.paper),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`character-sorter-${m.paper}.pdf`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);status();track('poster_exported');}catch(e){console.error(e);status('Could not export the PDF. Please try again.');}finally{busy=false;ui.exportPdf.disabled=!model?.sorted.length;}}
ui.source.addEventListener('input',schedule);ui.sample.addEventListener('click',()=>{ui.source.value=sample;schedule();track('sample_loaded');});ui.clear.addEventListener('click',()=>{ui.source.value='';schedule();ui.source.focus();});for(const id of ['sortOrder','includeSymbols','paper','originalFont','sortedFont'])ui[id].addEventListener('change',schedule);for(const id of ['background','originalColor','sortedColor'])ui[id].addEventListener('input',schedule);ui.reset.addEventListener('click',()=>{reset();schedule();});ui.exportPdf.addEventListener('click',exportPoster);read();
})();
