from pathlib import Path
import re
html=Path('index.html').read_text()
html=re.sub(r'<script src="([^.]+(?:\.min)?\.js)"></script>',lambda m:'<script>'+Path(m[1]).read_text()+'</script>',html)
assert "<script src=" not in html
Path('Window-Playing-III.html').write_text(html)
