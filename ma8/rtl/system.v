// Program port writes ROM while reset is held. Data RAM persists on reset.
// Initialize RAM using STORE before reading. cold_clear writes one byte per edge.
`default_nettype none
module ma8_system(input clk, reset, load_en, cold_clear,
    input [7:0] load_addr, input [11:0] load_word,
    output [7:0] pc,acc,x,led,addr,bus,alu_y,rdata,
    output [11:0] ir, output [1:0] phase, output [15:0] sel,
    output z,c,n,we,emit_byte,take,halted);
  reg [11:0] rom[0:255];
  reg [7:0] ram[0:255];
  wire [11:0] instr = rom[pc];
  assign rdata = ram[addr];
  always @(posedge clk) begin
    if (reset && load_en) rom[load_addr] <= load_word;
    if (reset && cold_clear) ram[load_addr] <= 0;
    else if (we) ram[addr] <= bus;
  end
  ma8 cpu(clk,reset,instr,rdata,pc,acc,x,led,ir,phase,z,c,n,sel,
          addr,bus,alu_y,we,emit_byte,take,halted);
endmodule
`default_nettype wire
