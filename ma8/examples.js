const examples = {
  "addition": "; Store 3, then add it to 5.\nLDI   3\nSTORE 0x10\nLDI   5\nADD   0x10\nSTORE 0x11\nOUT\nHALT\n",
  "fibonacci": "; Print 12 terms. RAM[0] and RAM[1]\n; hold consecutive terms.\nLDI   0\nSTORE 0\nLDI   1\nSTORE 1\nLDX   12\nloop:\n  LOAD  0\n  OUT\n  ADD   1\n  STORE 2\n  LOAD  1\n  STORE 0\n  LOAD  2\n  STORE 1\n  DEX\n  JZ    done\n  JMP   loop\ndone:\n  HALT\n",
  "borrow": "; 0 - 1 wraps to 255. C is clear.\nLDI   1\nSTORE 0\nLDI   0\nSUB   0\nJC    error\nOUT\n; 255 + 1 wraps to zero. C is set.\nADD   0\nJC    carry\nerror:\n  LDI 0xEE\n  OUT\n  HALT\ncarry:\n  OUT\n  HALT\n",
  "logic": "; Mask, combine and invert bits.\nLDI 0x3C\nAND 0x0F\nOUT\nOR  0xC0\nOUT\nXOR 0xFF\nOUT\nHALT\n",
  "hello": "; Output one ASCII byte at a time.\nLDI 72\nOUT\nLDI 69\nOUT\nLDI 76\nOUT\nOUT\nLDI 79\nOUT\nHALT\n",
  "multiply": "; Multiply 7 by 6 through addition.\nLDI 7\nSTORE 0x20\nLDI 0\nLDX 6\nloop:\n  ADD 0x20\n  DEX\n  JZ done\n  JMP loop\ndone:\n  OUT\n  HALT\n"
};
