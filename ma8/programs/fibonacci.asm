; Print 12 terms. RAM[0] and RAM[1]
; hold consecutive terms.
LDI   0
STORE 0
LDI   1
STORE 1
LDX   12
loop:
  LOAD  0
  OUT
  ADD   1
  STORE 2
  LOAD  1
  STORE 0
  LOAD  2
  STORE 1
  DEX
  JZ    done
  JMP   loop
done:
  HALT
