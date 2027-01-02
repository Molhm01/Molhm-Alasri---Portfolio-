// Usage: node asm.js programs/addition.asm > addition.hex
const fs=require('node:fs');
const {assemble,hex}=require('./machine.js');
try{
  const {words}=assemble(fs.readFileSync(process.argv[2],'utf8'));
  console.log(Array.from(words,w=>hex(w,3)).join('\n'));
}catch(e){ console.error(e.message);process.exitCode=1; }
