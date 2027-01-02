#include "Vbench.h"
#include "verilated_vcd_c.h"
#include <iostream>
#include <fstream>
#include <stdexcept>
#include <string>
using namespace std;
Vbench* d;
VerilatedVcdC* trace=nullptr;
int t=0;
void tick(){
 for(int level : {0,1}){
   d->clk=level; d->eval(); if(trace) trace->dump(t); t+=5;
 }
}
void check(bool ok,const string& msg){ if(!ok) throw runtime_error(msg); }
void units(){
 for(int i=0;i<8;i++){
   d->a=(i&1); d->b=((i>>1)&1); d->cin=i>>2; d->eval();
   check((d->hs+2*d->hc)==d->a+d->b,"half adder");
   check((d->fs+2*d->fc)==d->a+d->b+d->cin,"full adder");
 }
 for(int a=0;a<256;a++)for(int b=0;b<256;b++){
   d->a=a; d->b=b;
   int answer[]={a+b,a-b,a&b,a|b,a^b};
   for(int f=0;f<5;f++){
     d->fn=f; d->eval(); int y=answer[f]&255;
     bool c=f==0?a+b>255:f==1?a>=b:false;
     check(d->result==y && d->zero==(y==0) && d->carry==c &&
           d->negative==(y>=128),"ALU result or C/Z/N");
   }
 }
 cout<<"PASS half adder 4/4, full adder 8/8, ALU 327680/327680 (result and C/Z/N)\n";
}
int main(int argc,char **argv){
 Verilated::commandArgs(argc,argv);
 Verilated::traceEverOn(true); d=new Vbench;
 d->reset=1; d->load_en=0; d->cold_clear=0; tick();
 units(); d->a=0;d->b=0;d->cin=0;d->fn=0;
 // A synchronous reset must cancel STORE at its write edge.
 d->cold_clear=1; d->load_en=1;
 for(int i=0;i<3;i++){ d->load_word=i?0x300:0x1ff; d->load_addr=i; tick(); }
 d->reset=0;d->cold_clear=0;d->load_en=0;
 for(int i=0;i<5;i++)tick();
 check(d->we && d->bus==255,"STORE pending");
 d->reset=1; tick();
 check(!d->we && !d->rdata && !d->pc && !d->acc && !d->phase,"reset vs store");
 cout<<"PASS reset suppresses pending store\n";
 for(int k=1;k<argc;k++){
   string name=argv[k]; ifstream rom("build/"+name+".hex");
   d->reset=1;d->load_en=1;d->cold_clear=1;
   for(int i=0;i<256;i++){
     int word; check(bool(rom>>hex>>word),"missing ROM data "+name);
     d->load_word=word; d->load_addr=i;tick();
   }
   d->load_en=0;d->cold_clear=0; d->load_addr=0;d->load_word=0;
   if(name=="addition"){
     t=0;trace=new VerilatedVcdC; d->trace(trace,99);
     trace->open("evidence/addition.vcd");tick();
   }
   d->reset=0;
   ofstream csv("build/"+name+".csv");
   csv<<"pc,ir,phase,sel,acc,x,z,c,n,led,addr,rdata,alu_y,bus,we,emit_byte,take,halted\n";
   int stopped=0;
   for(int i=0;i<30000;i++){
     d->eval(); // observe settled values before the next rising edge
     csv<<+d->pc<<","<<d->ir<<","<<+d->phase<<","<<d->sel<<","<<+d->acc<<","<<+d->x<<","
       <<+d->z<<","<<+d->c<<","<<+d->n<<","<<+d->led<<","<<+d->addr<<","<<+d->rdata<<","
       <<+d->alu_y<<","<<+d->bus<<","<<+d->we<<","<<+d->emit_byte<<","<<+d->take<<","<<+d->halted<<"\n";
     if(d->halted && ++stopped==4)break;
     tick();
   }
   if(trace){trace->close();delete trace; trace=nullptr;}
   check(stopped==4,"did not halt "+name);
 }
 d->final();delete d;
}
