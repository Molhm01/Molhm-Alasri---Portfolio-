"""Create a self-contained DigitalJS source file from the CPU and assembled ROM."""
from pathlib import Path
import subprocess
here=Path(__file__).resolve().parent
d=here.parent
src=(d/'rtl/ma8.v').read_text()
for name in ('addition','fibonacci','hello'):
    words=subprocess.check_output(['node',str(d/'asm.js'),str(d/f'programs/{name}.asm')]).decode().splitlines()
    rom='\n'.join(f"      8'h{i:02X}: instr = 12'h{word};" for i,word in enumerate(words) if word!='F00')
    wrapper="""// MA-8 / """+name+""" / ROM from programs/"""+name+""".asm
// One startup reset edge. Restart by holding reset high over one rising edge.
module MA8_top(input clk, input reset,
    output [7:0] pc, output [11:0] ir, output [7:0] acc, x, led,
    output we, emit_byte, halted);
  reg boot = 1;
  always @(posedge clk) boot <= 0;
  wire rst = reset | boot;
  reg [11:0] instr;
  always @* begin
    case (pc)
"""+rom+"""
      default: instr = 12'hF00;
    endcase
  end
  wire [7:0] addr, bus, alu_y;
  reg [7:0] ram [0:255];
  wire [7:0] rdata = ram[addr];
  always @(posedge clk) if (we) ram[addr] <= bus;
  wire [1:0] phase;
  wire [15:0] sel;
  wire z,c,n,take;
  ma8 cpu(clk,rst,instr,rdata,pc,acc,x,led,ir,phase,z,c,n,sel,addr,bus,alu_y,we,emit_byte,take,halted);
endmodule
"""
    (here/('MA8_'+name+'.v')).write_text(wrapper+'\n'+src)
