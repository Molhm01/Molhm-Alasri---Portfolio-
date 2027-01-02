; Store 3, then add it to 5.
LDI   3
STORE 0x10
LDI   5
ADD   0x10
STORE 0x11
OUT
HALT
