"""Render Ukrainian and English versions from public/index.html."""
import json
import re
from pathlib import Path
from html import escape

directory = Path(__file__).parent
public = directory / 'public'
src = (public / 'index.html').read_text(encoding='utf-8')
words = json.loads((directory / 'translations.json').read_text(encoding='utf-8'))


def translate(match):
    original = match[0]
    key = original.strip()
    if not re.search('[а-яА-ЯёЁ]', key):
        return original
    return original.replace(key, escape(words[key][column], quote=True))


for column, lang in enumerate(('en','uk')):
    html = re.sub(r'(?<=>)[^<>]+(?=<)|(?<=")[^"<>]+(?=")', translate, src)
    html = html.replace('lang="ru"', f'lang="{lang}"')
    html = html.replace('class="brand" href="./"', f'class="brand" href="{lang}.html"')
    html = html.replace(f'value="{lang}"', f'value="{lang}" selected')
    html = html.replace('rel="canonical" href="https://osylauncher.pages.dev/"', f'rel="canonical" href="https://osylauncher.pages.dev/{lang}"')
    for asset in ('home.png','preview.jpg','valley.jpg'):
        html = html.replace(asset, asset.replace('.', f'-{lang}.'))
    (public / f'{lang}.html').write_text(html, encoding='utf-8')
