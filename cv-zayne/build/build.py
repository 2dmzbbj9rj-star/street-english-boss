import base64, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
nm = root/'build/node_modules/@fontsource'
def f(pkg, name):
    b = base64.b64encode((nm/pkg/'files'/name).read_bytes()).decode()
    return b
faces = [
 ('Anton',400,'anton','anton-latin-400-normal.woff2'),
 ('Space Grotesk',500,'space-grotesk','space-grotesk-latin-500-normal.woff2'),
 ('Space Grotesk',700,'space-grotesk','space-grotesk-latin-700-normal.woff2'),
 ('Permanent Marker',400,'permanent-marker','permanent-marker-latin-400-normal.woff2'),
]
css = ''
for fam,w,pkg,fn in faces:
    css += f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:normal;src:url(data:font/woff2;base64,{f(pkg,fn)}) format('woff2')}}\n"
# 'Space Grotesk' 400 -> reuse 500
css += f"@font-face{{font-family:'Space Grotesk';font-weight:400;font-style:normal;src:url(data:font/woff2;base64,{f('space-grotesk','space-grotesk-latin-500-normal.woff2')}) format('woff2')}}\n"
photo = 'data:image/jpeg;base64,' + base64.b64encode((root/'assets/photo-cadree.jpg').read_bytes()).decode()
html = (root/'build/template.html').read_text(encoding='utf-8').replace('/*FONTS*/', css).replace('PHOTO_SRC', photo)
(root/'cv-zayne.html').write_text(html, encoding='utf-8')
print('ok', len(html)//1024, 'Ko')
