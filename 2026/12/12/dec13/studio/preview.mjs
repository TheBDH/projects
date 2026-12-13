// Only the shell goes into the Studio build. The authenticated editor supplies
// the displayed revision directly to the same-origin iframe at runtime.
import {copyFile, mkdir, readFile, writeFile} from 'node:fs/promises'

const out = 'static/preview/'
await mkdir(out + 'assets', {recursive: true})
const html = await readFile('../index.html', 'utf8')
await writeFile(out + 'index.html', html.replace('<script defer src="live.js"></script>', ''))
for (const file of ['styles.css', 'samples.css', 'article.js', 'timeline.js', 'assets/herald-masthead.png']) {
  await copyFile('../' + file, out + file)
}
