# MA-8 • An 8-bit computer

Start with [the offline gallery](Portfolio.html) or [the 10-page lab report](MA8_CPU_Lab.pdf).

[Open the debugger](https://molhm-alasri-portfolio.vercel.app/ma-8.html#console) or extract the archive and open **index.html** in a browser. The simulator works offline. The source, schematics and test evidence live beside it.

## Try the first program

1. Select **5 + 3**. Click **Step** twice. Address 0x10 now holds 3.
2. Click **Step** once more. A holds 5. Click **Clock +1** twice and open **Signals**. IR is 410, the opcode is 4 and the data bus is 08. A is still 05.
3. Clock once. Only now does A become 08. This is why the adder and the register are separate.
4. Click **Run**. The CPU halts after 21 rising edges. Select **RAM**. Row 10, column +1 contains 08. The output LEDs read 00001000. **Reset** leaves RAM intact. **Assemble & load** starts with empty RAM.
5. Choose **Fibonacci** and run. Check for 0 1 1 2 3 5 8 13 21 34 55 89. Change LDX 12 to LDX 8, assemble and rerun. The last output should be 13.

![MA-8 halted with 08 on the LED port in DigitalJS](screenshots/MA8_03_Halt.jpg)

## Reproduce the DigitalJS captures

Open [DigitalJS Online](https://digitaljs.tilk.eu/). Load just one Verilog file from [browser](browser/). Use WebAssembly mode with zero propagation delay. If the lint service is unavailable, disable lint. Run the clock until halted goes high and pause. Use the magnifier on ram or cpu to follow the screenshots. For a new program start a fresh simulation. The wrappers use the same CPU as the debugger and a ROM built from the assembly examples. Regenerate them with `python3 browser/build.py`.

The DigitalJS wrapper leaves unwritten RAM unknown (xx). The local debugger starts with zeroed memory. All demonstration programs initialize the bytes they read. DigitalJS ticks can include time after HALT. Use [the edge trace](evidence/addition.csv) for cycle counts. Waveform files in evidence/ come from Verilator. The nine JPEGs are unedited browser screenshots. Check them with `cd screenshots && sha256sum -c SHA256SUMS.txt`.

The project extends a half-adder exercise with AI-assisted RTL and tests. All results are simulations.

## How it works

The design started with Molhm's CircuitVerse half adder. The subsequent RTL, simulator and verification suite were developed with AI assistance. Results here are digital simulations. No board programming, silicon measurements or implementation frequency is claimed.

- **Arithmetic** — Two half adders and an OR gate implement a full adder. Four stages share a carry chain, and two of those blocks form the byte adder. Subtraction computes A + (~B) + 1. AND, OR and XOR feed the same output multiplexer.
- **Storage** — A is the accumulator. X holds a loop count. PC addresses 256 instruction words. IR holds the current 12-bit instruction. Eight output flip-flops drive the LED port. An OUT strobe records a byte even when its value repeats.
- **Control** — Fetch latches ROM[PC] and increments the PC modulo 256. Decode raises one of 16 registered control bits. Execute writes the selected destination, evaluates a branch, or halts. Select signals retained outside execute do not enable stores. A synchronous active-high reset clears registers and flags and overrides writes.
- **Bus** — A multiplexer chooses the ALU result, memory read, literal or accumulator. Only execute enables architectural data writes. Intermediate bus values are visible throughout the other phases.
- **Memory** — Program and data addresses are independent. The system wrapper uses asynchronous reads and rising-edge writes. With reset asserted, load_en programs one ROM word at load_addr and cold_clear zeroes the RAM byte at that address. Sweep 0–255, then release reset and drop both enables. Warm reset leaves both arrays intact.
- **Simulation** — Yosys flattens the core. tests/pack.py orders combinational cells by dependency and extracts D/Q pin pairs. machine.js settles the two memory reads and all gates, samples every D input, then changes Q outputs together. The browser has the same synthesized core and behavioral memory arrays. No server, API key or generated picture runs the CPU.

## Instruction encoding

Each word is one hexadecimal opcode digit followed by two operand digits. Values accept decimal, 0x hex, 0b binary or labels. Labels are case insensitive. A semicolon starts a comment. Jump targets are absolute word addresses. Unused words contain F00. Instructions without operands encode their low byte as 00.

| Hex | Assembly | Effect | Flags |
|---|---|---|---|
| 0 | NOP | No data change | Keep |
| 1 | LDI k | A ← literal k | Keep |
| 2 | LOAD p | A ← RAM[p] | Keep |
| 3 | STORE p | RAM[p] ← A | Keep |
| 4 | ADD p | A ← A + RAM[p] | Z C N |
| 5 | SUB p | A ← A − RAM[p] | Z C N |
| 6 | AND k | A ← A AND k | Z 0 N |
| 7 | OR k | A ← A OR k | Z 0 N |
| 8 | XOR k | A ← A XOR k | Z 0 N |
| 9 | LDX k | X ← literal k | Keep |
| A | DEX | X ← X − 1 | Z C N |
| B | JMP p | PC ← p | Keep |
| C | JZ p | Jump if Z | Keep |
| D | JC p | Jump if C | Keep |
| E | OUT | Copy A to output latch and pulse write enable | Keep |
| F | HALT | Hold until reset | Keep |

Results wrap at 256. Z indicates zero and N copies bit 7. C records carry-out for ADD and the absence of a borrow for SUB or DEX. After 0 − 1 the result is FF, N is set and C is clear. After FF + 01 the result is 00 and both Z and C are set. Loads preserve flags, so use OR 0 to test a freshly loaded byte.

## Reproduce the verification

Node.js 20+ runs the assembler and gate-level tests using the supplied circuit. No npm dependencies.

```sh
node asm.js programs/addition.asm > addition.hex
node tests/check.js --js-only
```

A full rebuild also needs Python 3, Make, a C++ compiler, Verilator 5, Yosys and Graphviz. Run from this directory. The verified build used Verilator package 5.48.0 and YoWASP Yosys 0.71.

```sh
make clean
make
# If using YoWASP instead of native Yosys
make YOSYS=yowasp-yosys
```

The RTL tests exhaust the half and full adders and 256 × 256 × 5 ALU combinations, including C, Z and N. They also assert reset on a pending STORE. The system tests run six examples, three boundary programs and 32 seeded mixed programs. Each retired instruction is checked against a separate instruction interpreter, including the entire RAM, PC, A, X, flags, output stream and halt state. The Verilator comparison covers 18 signals for each sample, including four stopped samples per program. A failure raises an error and stops the build.

[Results](evidence/results.txt) · [Reference trace](evidence/addition.csv) · [Raw Verilator waveform](evidence/addition.vcd)

CSV row zero is the reset state. Commands in a row act on the next rising edge. The VCD includes the initial reset pulse and three extra clocks to test the halted state. Open it in GTKWave and add clk, phase, pc, ir, acc, bus, we, emit_byte and led. Simulation timestamps are arbitrary stimulus intervals.

## Schematics and source

[Full adder](evidence/full.svg) · [4-bit carry chain](evidence/nibble.svg) · [ALU](evidence/alu.svg) · [CPU](evidence/cpu.svg) · [Memory system](evidence/system.svg)

- rtl/ma8.v and rtl/system.v contain the core and memory wrapper.
- programs/ contains all six commented sources. The debugger saves edits as a local .asm file. Save changes before reloading.
- tests/bench.v and tests/run.cpp drive Verilator. tests/check.js implements the reference model and compares traces.
- netlist.ys builds the core circuit. blocks.ys produces diagrams with hierarchy intact. The cell counts exclude the two external memory arrays.
- panel.html, panel.css and panel.js implement the controls and clock plots. The single-file debugger embeds copies of the scripts for offline use. Run make test to rebuild it.
- Run executes up to 3,000 clocks at a time. The plot shows 24 samples, the CSV export includes up to 512 recent edges and the current state, and the port display shows the last 30 output bytes. Rerun resets the core and retains RAM.

