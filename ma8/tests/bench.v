module bench(input clk,reset,load_en,cold_clear, input [7:0] load_addr,
 input [11:0] load_word, output [7:0] pc,acc,x,led,addr,bus,alu_y,rdata,
 output [11:0] ir, output [1:0] phase, output [15:0] sel,
 output z,c,n,we,emit_byte,take,halted,
 input [7:0] a,b, input [2:0] fn, input cin,
 output [7:0] result, output carry,zero,negative,hs,hc,fs,fc);
 ma8_system dut(clk,reset,load_en,cold_clear,load_addr,load_word,
  pc,acc,x,led,addr,bus,alu_y,rdata,ir,phase,sel,z,c,n,we,emit_byte,take,halted);
 alu8 unit_alu(a,b,fn,result,carry,zero,negative);
 half_adder ha(a[0],b[0],hs,hc);
 full_adder fa(a[0],b[0],cin,fs,fc);
endmodule
