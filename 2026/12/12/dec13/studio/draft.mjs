// Refresh the optional file:// preview without shipping credentials or the
// unpublished document in the public site or the hosted Studio bundle.
import {writeFile} from 'node:fs/promises'
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2025-02-19'}).withConfig({
  perspective: 'drafts',
  useCdn: false,
})
const article = await client.fetch(`*[_id == "dec13" && _type == "timelineArticle"][0]{
  headline, byline, designCredit, description, intro, openingPhoto, closingPhoto,
  months[]{month, photo, entries[]{date, body}}
}`)
if (!article) throw new Error('No draft or published article found. Check your Sanity account.')
await writeFile('../local-draft.js', 'renderArticle(' + JSON.stringify(article) + ', true);\n', {mode: 0o600})
console.log('Refresh the local index.html file to see the saved article.')
