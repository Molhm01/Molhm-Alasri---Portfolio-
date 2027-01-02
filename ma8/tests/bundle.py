"""Refresh the self-contained simulator after editing RTL or the front end."""
from pathlib import Path
def read(name):return Path(name).read_text()
old=read('index.html')
style=old.split('<style>')[1].split('#console{')[0]
layout=old.split('\n.ma8{',1)[1].split('</style>',1)[0]
before=old.split('</style>',1)[1].split('<section id="console"')[0]
after=old.split('</noscript>')[1].split('</section>',1)[1].split('<script>')[0]
after=after.split('<pre>')[0]+'<pre>'+read('evidence/results.txt').strip()+'</pre>'+after.split('</pre>')[1]
script=''.join('<script>\n'+read(name)+'\n</script>' for name in ['circuit.js','machine.js','examples.js','panel.js'])
Path('index.html').write_text(old.split('<style>')[0]+'<style>'+style+read('panel.css')+'\n.ma8{'+layout+'</style>'+before+read('panel.html').rstrip()+after+script+'</body></html>')
