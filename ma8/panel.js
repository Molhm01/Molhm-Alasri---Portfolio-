'use strict';
(()=>{
const {Machine,assemble,decode,hex}=MA8;
const el=id=>document.getElementById(id);
const phases=['Fetch','Decode','Execute','Halted'];
const names=['5 + 3','Fibonacci','Carry & borrow','Bit masks','HELLO','7 × 6'];
let m,loaded='',romCount=0;
const tab=(active,items)=>{
  for(const [btn,pane] of Object.entries(items)){
    el(btn).classList.toggle('active',btn===active);
    el(btn).setAttribute('aria-pressed',String(btn===active));
    el(pane).hidden=btn!==active;
  }
};
const editors={romBtn:'listing',editBtn:'editing'};
const views={logBtn:'log',ramBtn:'memory',signalBtn:'signals'};
function note(msg,error=false){
  el('note').textContent=msg;el('note').classList.toggle('error',error);
}
function table(headers,rows,cls=''){
  return '<table class="'+cls+'"><thead><tr>'+headers.map(s=>'<th>'+s+'</th>').join('')+
    '</tr></thead><tbody>'+rows.join('')+'</tbody></table>';
}
function row(values,now=false){
  return '<tr'+(now?' class="now"':'')+'>'+values.map(s=>'<td>'+s+'</td>').join('')+'</tr>';
}
function load(src){
  try{
    const {words,rows}=assemble(src);
    m=new Machine(words);loaded=src;romCount=rows.length;
    el('source').value=src;
    el('rom').innerHTML=Array.from(words,(w,i)=>row([hex(i),hex(w,3),decode(w)])).join('');
    tab('romBtn',editors);tab('logBtn',views);
    paint('Ready. Run the program, step one instruction or advance one clock.');
    return true;
  }catch(err){note(err.message,true);return false}
}
function plot(){
  const samples=m.history.slice(-23).concat(m.sample()), target=el('plot');
  const width=Math.max(690,target.clientWidth),height=208;
  const ratio=Math.min(devicePixelRatio||1,3);
  const canvas=document.createElement('canvas');
  canvas.width=width*ratio;canvas.height=height*ratio;
  canvas.style.height=height+'px';
  canvas.setAttribute('aria-label','Clock samples from '+samples[0].cycle+' to '+m.cycles+'. Use Trace download for the data.');
  canvas.setAttribute('role','img');target.replaceChildren(canvas);
  const ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);
  const signals=['phase','pc','acc','bus','we','emit_byte','led'];
  const names=['Phase','PC','A','Bus','RAM WE','OUT WE','LED'];
  const left=86,dx=(width-left-12)/24;
  el('range').textContent='Edges '+samples[0].cycle+' – '+m.cycles;
  ctx.font='12px monospace';ctx.textBaseline='middle';
  for(let i=0;i<24;i++){
    const x=left+i*dx;
    ctx.fillStyle='#20303c';ctx.fillRect(x,7,1,height-17);
    if(samples[i]){
      ctx.fillStyle='#96a9bd';ctx.textAlign='center';
      if(dx>=34||samples[i].cycle<1000||!(i%2))ctx.fillText(samples[i].cycle,x+dx/2,16);
    }
  }
  signals.forEach((k,j)=>{
    const mid=40+j*24;
    ctx.fillStyle='#adbfce';ctx.textAlign='left';ctx.fillText(names[j],15,mid);
    ctx.strokeStyle=['#99b0ca','#86c0ff','#78d5f2','#ffcd80','#ef9bb3','#65ecbc','#65ecbc'][j];
    ctx.lineWidth=1.35;
    for(let i=0;i<samples.length;){
      const v=samples[i][k],x=left+i*dx;
      let end=i+1;while(end<samples.length&&samples[end][k]===v)end++;
      const right=left+end*dx;
      ctx.beginPath();
      if(k==='we'||k==='emit_byte'){
        if(i)ctx.moveTo(x,mid+(v?7:-7));
        ctx.lineTo(x,mid+(v?-7:7));ctx.lineTo(right,mid+(v?-7:7));
        if(v){ctx.fillStyle=ctx.strokeStyle+'36';ctx.fillRect(x,mid-7,right-x,14)}
      }else{
        ctx.moveTo(x,mid);ctx.lineTo(x+4,mid-9);ctx.lineTo(right-4,mid-9);
        ctx.lineTo(right,mid);ctx.lineTo(right-4,mid+9);ctx.lineTo(x+4,mid+9);ctx.closePath();
        ctx.fillStyle=ctx.strokeStyle;ctx.textAlign='center';
        ctx.fillText(k==='phase'?'FDEH'[v]:hex(v),(x+right)/2,mid);
      }
      ctx.stroke();i=end;
    }
  });
}
function paint(msg){
  const s=m.sample(),idx=(s.pc-(s.phase===0?0:1))&255;
  el('mode').textContent=phases[s.phase];
  el('count').textContent=s.cycle+' clk';
  el('run').textContent=s.halted?'Rerun':'Run';for(const id of ['step','tick'])el(id).disabled=!!s.halted;
  const rows=el('rom').children;
  for(let i=0;i<256;i++){
    rows[i].hidden=i>=romCount&&i!==idx;
    rows[i].classList.toggle('now',i===idx);
  }
  const listing=el('listing');
  if(!listing.hidden){
    const diff=rows[idx].getBoundingClientRect().top-listing.getBoundingClientRect().top;
    if(diff<32||diff>listing.clientHeight-35)listing.scrollTop+=diff-90;
  }
  el('registers').innerHTML=['PC','IR','A','X'].map((k,i)=>'<div>'+k+'<b>'+hex([s.pc,s.ir,s.acc,s.x][i],i===1?3:2)+'</b></div>').join('');
  el('flags').innerHTML=['z','c','n'].map(k=>'<span class="'+(s[k]?'lit':'')+'">'+k.toUpperCase()+' '+s[k]+'</span>').join('');
  el('lamps').innerHTML=s.led.toString(2).padStart(8,'0').split('').map(b=>'<span class="'+(b==='1'?'lit':'')+'">'+b+'</span>').join('');
  el('dec').textContent='0x'+hex(s.led)+' / '+s.led;
  const bytes=m.output.slice(-30);
  el('out').textContent=bytes.length?(m.output.length>30?'… ':'')+bytes.join(' ')+(bytes.every(b=>b>=32&&b<127)?'  ·  '+String.fromCharCode(...bytes):''):'Waiting for OUT';
  const trace=m.history.filter(h=>h.phase===2).reverse();
  el('log').innerHTML=table(['Edge','PC','Op','Bus','Action'],trace.map((h,i)=>row([h.cycle+1,hex((h.pc-1)&255),decode(h.ir).split(' ')[0],hex(h.bus),action(h)],i===0)))+
    (trace.length?'':'<div style="padding:16px;color:#91a4b9">Executed instructions appear here.</div>');
  el('log').scrollTop=0;
  el('signals').innerHTML=table(['Signal','Value'],Object.entries({
    'ROM[PC]':hex(s.instr,3),'IR opcode':hex(s.ir>>8,1),'Decoder':hex(s.sel,4),
    'RAM address':hex(s.addr),'RAM read':hex(s.rdata),'ALU result':hex(s.alu_y),
    'Data bus':hex(s.bus),'RAM write':s.we,'Output write':s.emit_byte,'Branch taken':s.take
  }).map(pair=>row(pair)));
  let ram=[];
  for(let a=0;a<256;a+=8){
    const vals=[hex(a)];
    for(let i=a;i<a+8;i++)vals.push(hex(m.ram[i]));
    ram.push(row(vals));
  }
  el('memory').innerHTML=table(['Addr','+0','+1','+2','+3','+4','+5','+6','+7'],ram,'ram');
  const r=el('memory').querySelectorAll('tbody tr');
  for(const addr of m.touched)r[addr>>3].children[1+addr%8].classList.add('touched');
  r[s.addr>>3].children[1+s.addr%8].classList.add('address');
  if(!msg)msg=s.halted?'HALT at 0x'+hex(idx)+'. '+(bytes.length?'Last output = '+s.led+'. ':'')+'Reset to run again.':
    s.phase===0?'Next fetch at 0x'+hex(s.pc)+' · '+decode(s.instr):
    s.phase===1?'IR holds '+decode(s.ir)+'. The next edge selects its control line.':
    decode(s.ir)+' · next edge → '+action(s)+' · bus 0x'+hex(s.bus);
  note(msg);plot();
}
function action(s){
  const op=s.ir>>8;
  if(s.we)return 'RAM['+hex(s.addr)+']';
  if(s.emit_byte)return 'OUT '+s.bus;
  if(s.take)return 'PC ← '+hex(s.addr);
  return ['—','A','A','RAM','A + RAM','A − RAM','A AND','A OR','A XOR','X','X − 1','JMP','Skip','Skip','OUT','Stop'][op];
}
function download(name,data){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([data],{type:'text/plain'}));a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
Object.keys(examples).forEach((k,i)=>el('sample').add(new Option(names[i],k)));
el('sample').add(new Option('Custom','custom'));el('sample').lastChild.disabled=true;
let current='addition';
el('sample').onchange=()=>{
  if(el('source').value!==loaded&&!confirm('Discard the edited source and load this example?')){el('sample').value=current;return}
  current=el('sample').value;load(examples[current]);
};
el('assemble').onclick=()=>{if(load(el('source').value))el('sample').value=current='custom'};
el('save').onclick=()=>download('program.asm',el('source').value);
el('export').onclick=()=>{
  const data=m.history.concat(m.sample());
  download('ma8-trace.csv',[Object.keys(data[0]).join(','),...data.map(s=>Object.values(s).join(','))].join('\n'));
};
for(const k in editors)el(k).onclick=()=>{tab(k,editors);if(k==='romBtn')paint()};
for(const k in views)el(k).onclick=()=>tab(k,views);
el('reset').onclick=()=>{m.reset();paint('CPU reset. RAM retained. Assemble & load to clear memory.')};
function execute(which){
  if(el('source').value!==loaded){note('Assembly changed. Select Edit assembly, then Assemble & load.',true);return}
  if(which==='run'){if(m.read('halted'))m.reset();for(let i=0;i<3000&&!m.read('halted');i++)m.tick()}
  else if(which==='step')m.step();else m.tick();
  paint(which==='run'&&!m.read('halted')?'Paused after 3,000 clocks. Run again to continue or reset to stop.':'');
}
for(const k of ['run','step','tick'])el(k).onclick=()=>execute(k);
load(examples.addition);
window.addEventListener('resize',plot);
})();

