"""Make one offline HTML file from the static assets."""
from pathlib import Path
import base64
root=Path(__file__).parent
def read(path):return (root/path).read_text()
def encoded(path):return base64.b64encode((root/path).read_bytes()).decode()
page=read('index.html').replace("default-src 'self';","default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:;")
css=read('style.css').replace('assets/inter.woff2','data:font/woff2;base64,'+encoded('assets/inter.woff2'))
page=page.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
for path in ['assets/icons.js','demo.js','intelligence.js','ownership.js','app.js']:
    page=page.replace(f'<script src="{path}"></script>','<script>'+read(path)+'</script>')
for lib in ['inter','lucide']:
    page+='\n<!-- '+read(f'assets/{lib}-LICENSE.txt').replace('--','- -')+' -->'
page=page.replace('href="audit.html"','href="https://postomega-i4d5.netlify.app/audit"')
print(page.replace('href="story.html"','href="https://postomega-i4d5.netlify.app/story"'))
