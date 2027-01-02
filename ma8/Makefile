YOSYS ?= yosys
VERILATOR ?= verilator
.PHONY: all test quick diagrams clean

all: test diagrams

test:
	mkdir -p build evidence
	$(YOSYS) -l build/synthesis.log -q netlist.ys
	python3 tests/pack.py
	$(VERILATOR) --cc --exe --build -j 2 --trace --top-module bench -Mdir build/obj rtl/ma8.v rtl/system.v tests/bench.v tests/run.cpp
	node tests/check.js > build/verified.log
	cat build/verified.log
	cp build/verified.log evidence/results.txt
	cp build/addition.csv evidence/
	python3 tests/bundle.py
quick:
	node tests/check.js --js-only

diagrams:
	mkdir -p build evidence
	$(YOSYS) -q blocks.ys
	for b in full nibble alu cpu system; do dot -Tsvg build/$$b.dot -o evidence/$$b.svg || exit 1; done
clean:
	rm -rf build
