"""Convert the flattened Yosys result into a dependency-ordered circuit.
Reject unexpected cells, latches, multiple drivers, cycles and unknown inputs."""
import json
from pathlib import Path
m=json.loads(Path('build/net.json').read_text())['modules']['ma8']
ports={k:p['bits'] for k,p in m['ports'].items()}
def bit(b):
    if b in ('0','1'): return int(b)
    assert isinstance(b,int) and b>1,b
    return b
known={0,1}
for k,p in m['ports'].items():
    if p['direction']=='input': known.update(ports[k])
ff=[]; comb={}; order=[]
for cell in m['cells'].values():
    typ=cell['type']
    if typ=='$scopeinfo':continue
    pins={k:bit(v[0]) for k,v in cell['connections'].items() if len(v)==1}
    if typ=='$_DFF_P_':
        assert pins['C']==ports['clk'][0] and pins['Q'] not in known
        ff.append([pins['Q'],pins['D']]);known.add(pins['Q'])
    else:
        op=['$_AND_','$_OR_','$_XOR_','$_NOT_','$_MUX_'].index(typ)
        y=pins['Y'];assert y not in comb
        comb[y]=[op,y,pins['A'],pins.get('B',0),pins.get('S',0)]
while comb:
    count=len(comb)
    for y,gate in list(comb.items()):
        if known.issuperset(gate[2:]):
            assert y not in known
            known.add(y);order.append(comb.pop(y))
    assert len(comb)<count
assert all(d in known for q,d in ff)
assert all(b in known for p in ports.values() for b in p)
net=dict(ports=ports,flops=ff,gates=order,size=max(known)+1)
Path('circuit.js').write_text('// Yosys netlist generated from rtl/ma8.v by tests/pack.py\nconst circuit = '+json.dumps(net,separators=(',',':'))+';\nif(typeof module!=="undefined") module.exports=circuit;\n')
print(f'{len(ff)} flip-flops and {len(order)} combinational cells in CPU core')
