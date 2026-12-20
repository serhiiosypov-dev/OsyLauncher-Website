import re
from pathlib import Path
src=Path('public/index.html').read_text()
rows=[line.split('|') for line in Path('translations.txt').read_text().splitlines()]
for n,lang in enumerate(['en','uk']):
    it=iter(rows)
    html=re.sub(r'(?<=>)[^<>]*[а-яА-ЯёЁ][^<>]*(?=<)',lambda m:next(it)[n],src)
    assert next(it,None)==None
    html=html.replace('lang="ru"',f'lang="{lang}"')
    labels=['Language','Play video','Launcher overview','Dig and build','Zoom','Home','Close','Screenshot'] if n==0 else ['Мова','Дивитися відео','Огляд лаунчера','Копати й будувати','Збільшити','Головна','Закрити','Знімок екрана']
    attrs=iter([rows[4][n]]+labels)
    html=re.sub(r'"[^"<>]*[а-яА-ЯёЁ][^"<>]*"(?=[ >])',lambda m:'"'+next(attrs)+'"',html)
    for name in ['home','game']: html=html.replace(name+'.png',name+'-'+lang+'.png')
    Path('public/'+lang+'.html').write_text(html)
