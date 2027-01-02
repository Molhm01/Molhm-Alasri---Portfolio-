; Multiply 7 by 6 through addition.
LDI 7
STORE 0x20
LDI 0
LDX 6
loop:
  ADD 0x20
  DEX
  JZ done
  JMP loop
done:
  OUT
  HALT
