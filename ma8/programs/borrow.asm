; 0 - 1 wraps to 255. C is clear.
LDI   1
STORE 0
LDI   0
SUB   0
JC    error
OUT
; 255 + 1 wraps to zero. C is set.
ADD   0
JC    carry
error:
  LDI 0xEE
  OUT
  HALT
carry:
  OUT
  HALT
