'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),cp=require('node:child_process');
const {Machine,assemble,hex,ops}=require('../machine');
const expected={addition:[8],fibonacci:[0,1,1,2,3,5,8,13,21,34,55,89],borrow:[255,0],
  logic:[12,204,51],hello:[72,69,76,76,79],multiply:[42]};
const samples=Object.fromEntries(Object.keys(expected).map(k=>[k,fs.readFileSync('programs/'+k+'.asm','utf8')]));
fs.mkdirSync('build',{recursive:true});
fs.writeFileSync('examples.js','const examples = '+JSON.stringify(samples,null,2)+';\n');
const programs={...samples,wrap:'JMP 255\nHALT\n'+'NOP\n'.repeat(253)+'JMP 1',
  edge:'LDI 0xFF\nSTORE 255\nNOP\nLOAD 255\nSUB 255\nJC 7\nHALT\nJZ 9\nHALT\nOUT\nHALT',
};
// At 255, fall through to 0. First pass uses RAM to distinguish the second pass.
programs.pcwrap='LOAD 0\nOR 0\nJZ 4\nHALT\nLDI 1\nSTORE 0\nJMP 255\n'+'NOP\n'.repeat(249);
let seed=8675309;
function rng(k){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed>>>8)%k}
for(let j=0;j<32;j++){
  const lines=[];
  for(let i=0;i<250;i++){
    let op=rng(15),arg=rng(256);
    if(op>=11&&op<=13)arg=Math.min(250,i+1+rng(5));
    lines.push(ops[op]+([0,10,14].includes(op)?'':' '+arg));
  }
  programs['seed'+j]=lines.join('\n')+'\nHALT';
}
for(const invalid of ['','JMP lost','OUT 1','LDI 256','LDI -1','LDI 2.5','XX','ADD','A: NOP\nA: HALT','NOP\n'.repeat(257)])
  assert.throws(()=>assemble(invalid));
assert.equal(assemble('start: LDI 0b11\njmp start').words[0],0x103);
const cases=Object.entries(programs).map(([name,src])=>{
  const {words}=assemble(src);
  fs.writeFileSync('build/'+name+'.hex',Array.from(words,w=>hex(w,3)).join('\n')+'\n');
  return [name,words];
});
const rtl=!process.argv.includes('--js-only');
if(rtl)cp.execFileSync('build/obj/Vbench',Object.keys(programs),{stdio:'inherit'});
// Independent instruction-level reference. Uses native integer math, not the gate network.
class Ref{
  constructor(){this.pc=this.acc=this.x=this.led=this.z=this.c=this.n=0;this.halted=0;this.ram=new Uint8Array(256);this.output=[]}
  run(rom){
    const word=rom[this.pc],op=word>>8,k=word&255;this.pc=(this.pc+1)&255;
    let y;
    switch(op){
      case 0:break;
      case 1:this.acc=k;break;
      case 2:this.acc=this.ram[k];break;
      case 3:this.ram[k]=this.acc;break;
      case 4:y=this.acc+this.ram[k];break;
      case 5:y=this.acc-this.ram[k];break;
      case 6:y=this.acc&k;break;
      case 7:y=this.acc|k;break;
      case 8:y=this.acc^k;break;
      case 9:this.x=k;break;
      case 10:y=this.x-1;break;
      case 11:this.pc=k;break;
      case 12:if(this.z)this.pc=k;break;
      case 13:if(this.c)this.pc=k;break;
      case 14:this.output.push(this.led=this.acc);break;
      case 15:this.halted=1;break;
    }
    if(y!==undefined){
      this.c=Number(op===4?y>255:(op===5||op===10)&&y>=0);
      y&=255;this.z=Number(y===0);this.n=y>>7;
      if(op===10)this.x=y;else this.acc=y;
    }
  }
}
let count=0,edges=0;const seen=new Set();
for(const [name,words] of cases){
  const m=new Machine(words),ref=new Ref();
  let lines,keys;
  if(rtl){
    lines=fs.readFileSync('build/'+name+'.csv','utf8').trim().split('\n');
    keys=lines.shift().split(',');
  }
  function compare(){
    if(rtl){
      const data=lines[m.cycles].split(',').map(Number),s=m.sample();
      keys.forEach((k,i)=>assert.equal(s[k],data[i],name+' edge '+m.cycles+' '+k));
      edges++;
    }
  }
  while(!ref.halted){
    assert.ok(m.cycles<30000);seen.add(words[ref.pc]>>8);
    ref.run(words);
    for(let j=0;j<3;j++){compare();assert.equal(m.read('phase'),j);m.tick()}
    for(const k of ['pc','acc','x','led','z','c','n','halted'])assert.equal(m.read(k),ref[k],name+' '+k);
    assert.deepEqual(m.ram,ref.ram);assert.deepEqual(m.output,ref.output);count++;
  }
  if(expected[name]){
    assert.deepEqual(m.output,expected[name]);
    console.log('PASS',name,m.cycles+' clocks, OUT =',m.output.join(' '));
  }
  if(name==='addition')assert.equal(m.ram[17],8);
  for(let j=0;j<4;j++){compare();assert.equal(m.read('halted'),1);m.tick()}
  if(rtl)assert.equal(m.cycles,lines.length);
  m.reset();assert.equal(m.read('pc'),0);assert.deepEqual(m.ram,ref.ram);
}
assert.equal(seen.size,16);
console.log('PASS',cases.length,'programs,',count,'instructions, 16/16 opcodes vs independent ISA model');
if(rtl)console.log('PASS',edges,'clock samples matched Verilator across 18 signals each');
