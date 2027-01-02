; Mask, combine and invert bits.
LDI 0x3C
AND 0x0F
OUT
OR  0xC0
OUT
XOR 0xFF
OUT
HALT
