// MA-8 / fibonacci / ROM from programs/fibonacci.asm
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
      8'h00: instr = 12'h100;
      8'h01: instr = 12'h300;
      8'h02: instr = 12'h101;
      8'h03: instr = 12'h301;
      8'h04: instr = 12'h90C;
      8'h05: instr = 12'h200;
      8'h06: instr = 12'hE00;
      8'h07: instr = 12'h401;
      8'h08: instr = 12'h302;
      8'h09: instr = 12'h201;
      8'h0A: instr = 12'h300;
      8'h0B: instr = 12'h202;
      8'h0C: instr = 12'h301;
      8'h0D: instr = 12'hA00;
      8'h0E: instr = 12'hC10;
      8'h0F: instr = 12'hB05;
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

// MA-8. All state changes on rising clock edges. Bit zero is the LSB.
`default_nettype none
module half_adder(input a,b, output s,c);
  assign s = a ^ b;
  assign c = a & b;
endmodule

module full_adder(input a,b,cin, output s,cout);
  wire p,g,h;
  half_adder ab(a,b,p,g);
  half_adder plus_carry(p,cin,s,h);
  assign cout = g | h;
endmodule

module add4(input [3:0] a,b, input cin, output [3:0] s, output cout);
  wire [4:0] chain;
  assign chain[0] = cin;
  genvar i;
  generate for (i=0; i<4; i=i+1) begin : bit_slice
    full_adder fa(a[i], b[i], chain[i], s[i], chain[i+1]);
  end endgenerate
  assign cout = chain[4];
endmodule

module alu8(input [7:0] a,b, input [2:0] fn,
            output reg [7:0] result, output carry,zero,negative);
  // ADD=0 SUB=1 AND=2 OR=3 XOR=4. Two's complement subtraction.
  wire sub = fn == 1;
  wire [7:0] rhs = b ^ {8{sub}};
  wire [7:0] sum;
  wire c4,c8;
  add4 low(a[3:0],rhs[3:0],sub,sum[3:0],c4);
  add4 high(a[7:4],rhs[7:4],c4,sum[7:4],c8);
  always @* begin
    case(fn)
      2: result = a & b;
      3: result = a | b;
      4: result = a ^ b;
      default: result = sum;
    endcase
  end
  assign carry = (fn < 2) & c8; // C=1 means no borrow after SUB
  assign zero = (result == 0);
  assign negative = result[7];
endmodule

module ma8(input clk,reset, input [11:0] instr, input [7:0] rdata,
    output reg [7:0] pc,acc,x,led, output reg [11:0] ir,
    output reg [1:0] phase, output reg z,c,n, output reg [15:0] sel,
    output [7:0] addr,bus,alu_y, output we,emit_byte,take,halted);
  localparam FETCH=0, DECODE=1, EXEC=2, STOP=3;
  // sel bits correspond to opcode numbers in the ISA table.
  wire execute = (phase == EXEC) && !reset;
  wire math_op = |sel[8:4] || sel[10];
  wire [7:0] left = sel[10] ? x : acc;
  wire [7:0] right = sel[10] ? 8'd1 : (sel[4] || sel[5]) ? rdata : addr;
  wire [2:0] fn = sel[5] || sel[10] ? 3'd1 : sel[6] ? 3'd2 :
                  sel[7] ? 3'd3 : sel[8] ? 3'd4 : 3'd0;
  wire new_c,new_z,new_n;
  alu8 alu(left,right,fn,alu_y,new_c,new_z,new_n);
  assign addr = ir[7:0];
  assign bus = math_op ? alu_y : sel[2] ? rdata : (sel[1] || sel[9]) ? addr : acc;
  assign we = execute && sel[3];
  assign emit_byte = execute && sel[14];
  assign take = execute && (sel[11] || (sel[12] && z) || (sel[13] && c));
  assign halted = phase == STOP;
  always @(posedge clk) begin
    if (reset) begin
      pc<=0; ir<=0; acc<=0; x<=0; led<=0; sel<=0;
      z<=0; c<=0; n<=0; phase<=FETCH;
    end else case(phase)
      FETCH: begin
        ir <= instr;
        pc <= pc + 8'd1;
        phase <= DECODE;
      end
      DECODE: begin
        sel <= 16'd1 << ir[11:8];
        phase <= EXEC;
      end
      EXEC: begin
        if (sel[1] || sel[2] || |sel[8:4]) acc <= bus;
        if (sel[9] || sel[10]) x <= bus;
        if (math_op) begin z<=new_z; c<=new_c; n<=new_n; end
        if (take) pc <= addr;
        if (emit_byte) led <= bus;
        phase <= sel[15] ? STOP : FETCH;
      end
      STOP: phase <= STOP;
    endcase
  end
endmodule
`default_nettype wire
