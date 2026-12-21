import { readFileSync as read, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const src = (p) => read('src/' + p, 'utf8')
const script = [
  src('mail.min.js'),
  "'use strict';",
  ...['data', 'mail', 'ui', 'actions', 'transport'].map((x) => src(x + '.js')),
]
  .join('\n;\n')
  .replace(/<\/script/gi, '<\\/script')
const icon = 'data:image/svg+xml;base64,' + read('icon.svg').toString('base64')
const hash = createHash('sha256').update(script).digest('base64')
let html = src('shell.html')
  .replaceAll('@@icon', icon)
  .replace('@@hash', hash)
  .replace('@@style', () => src('style.css'))
  .replace('@@code', () => script)
  .replace('@@license', () => read('LICENSE-Postal-Mime.txt', 'utf8'))
writeFileSync('index.html', html)
