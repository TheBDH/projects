// Only the shell goes into the Studio build. The authenticated editor supplies
// the displayed revision directly to the same-origin iframe at runtime.
import {createHash} from 'node:crypto'
import {mkdir, readFile, writeFile} from 'node:fs/promises'

const out = 'static/preview/'
await mkdir(out + 'assets', {recursive: true})
let html = (await readFile('../index.html', 'utf8'))
  .replace('<script defer src="live.js"></script>', '')
  .replace(/\.(js|css)\?v=[a-f0-9]+"/g, '.$1"')
// Sanity caches the scripts and styles for a day. Keep them in sync with the HTML.
for (const file of ['styles.css', 'samples.css', 'article.js', 'timeline.js', 'assets/herald-wordmark.png']) {
  const contents = await readFile('../' + file)
  const version = createHash('sha256').update(contents).digest('hex').slice(0, 12)
  html = html.replace(`"${file}"`, `"${file}?v=${version}"`)
  await writeFile(out + file, contents)
}
await writeFile(out + 'index.html', html)
