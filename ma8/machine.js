'use strict';
// Both Node and the offline browser run the same netlist. No CPU opcode
// handlers live here. Memory buses settle before the rising edge.
const MA8 = (() => {
  const net=typeof module==='undefined'? circuit : require('./circuit.js');
  const {ports,flops,gates}=net;
  const ops='NOP LDI LOAD STORE ADD SUB AND OR XOR LDX DEX JMP JZ JC OUT HALT'.split(' ');
  const noArg=new Set(['NOP','DEX','OUT','HALT']);
  const hex=(n,width=2)=>n.toString(16).toUpperCase().padStart(width,'0');
  function assemble(text){
    const labels=new Map(), rows=[];
    text.split(/\r?\n/).forEach((raw,i)=>{
      let s=raw.split(';')[0].trim().toUpperCase();
      const fail=msg=>{throw Error('Line '+(i+1)+' — '+msg)};
      const m=s.match(/^([A-Z_][A-Z_0-9]*):/);
      if(m){
        if(labels.has(m[1]))fail('Repeated label '+m[1]);
        labels.set(m[1],rows.length);s=s.slice(m[0].length).trim();
      }
      if(!s)return;
      const [op,arg,...rest]=s.split(/\s+/);
      if(!ops.includes(op))fail('Unknown instruction '+op);
      if(rest.length||noArg.has(op)!==(arg===undefined))fail(op+(noArg.has(op)?' takes no operand':' takes one operand'));
      if(rows.length>=256)fail('ROM holds 256 words');
      rows.push({op,arg,line:i+1,fail});
    });
    if(!rows.length)throw Error('Enter at least one instruction.');
    const words=new Uint16Array(256).fill(0xf00);
    rows.forEach(({op,arg,fail},i)=>{
      let value=0;
      if(arg!==undefined){
        if(labels.has(arg))value=labels.get(arg);
        else if(/^(?:[0-9]+|0X[0-9A-F]+|0B[01]+)$/.test(arg))value=Number(arg);
        else fail('Unknown label or invalid byte '+arg);
        if(value>255)fail('Operand must be in 0–255');
      }
      words[i]=(ops.indexOf(op)<<8)|value;
    });
    return {words,rows};
  }
  function decode(w){
    const op=ops[w>>>8];
    return op+(noArg.has(op)?'':' 0x'+hex(w&255));
  }
  class Machine {
    constructor(words){
      this.rom=words.slice();this.ram=new Uint8Array(256);
      this.pins=new Uint8Array(net.size);this.pins[1]=1;
      this.d=new Uint8Array(flops.length);
      this.reset();
    }
    read(name){
      let v=0;const pins=ports[name];
      for(let i=0;i<pins.length;i++)v|=this.pins[pins[i]]<<i;
      return v;
    }
    drive(name,n){
      const p=ports[name];
      for(let i=0;i<p.length;i++)this.pins[p[i]]=(n>>i)&1;
    }
    settle(reset=0){
      this.drive('reset',reset);
      this.drive('instr',this.rom[this.read('pc')]);
      // Address is wired to the low 8 IR flip-flops.
      this.drive('rdata',this.ram[this.read('ir')&255]);
      const p=this.pins;
      for(let i=0;i<gates.length;i++){
        const [type,y,a,b,s]=gates[i];
        switch(type){
          case 0:p[y]=p[a]&p[b];break;
          case 1:p[y]=p[a]|p[b];break;
          case 2:p[y]=p[a]^p[b];break;
          case 3:p[y]=1^p[a];break;
          case 4:p[y]=p[s]?p[b]:p[a];break;
        }
      }
    }
    latch(){
      for(let i=0;i<flops.length;i++)this.d[i]=this.pins[flops[i][1]];
      for(let i=0;i<flops.length;i++)this.pins[flops[i][0]]=this.d[i];
    }
    reset(){
      this.settle(1);this.latch();this.settle();
      this.cycles=0;this.output=[];this.history=[];this.touched=new Set();
    }
    sample(){
      const s={cycle:this.cycles};
      for(const k in ports)s[k]=this.read(k);
      return s;
    }
    tick(){
      const s=this.sample();
      if(s.we){this.ram[s.addr]=s.bus;this.touched.add(s.addr)}
      if(s.emit_byte)this.output.push(s.bus);
      this.latch();this.cycles++;this.settle();
      this.history.push(s);if(this.history.length>512)this.history.shift();
      return s;
    }
    step(){
      if(this.read('halted'))return;
      do{this.tick()}while(this.read('phase')===1||this.read('phase')===2);
    }
  }
  return {Machine,assemble,decode,hex,ops,net};
})();
if(typeof module!=='undefined')module.exports=MA8;
