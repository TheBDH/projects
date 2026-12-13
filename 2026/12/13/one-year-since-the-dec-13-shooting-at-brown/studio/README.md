# Dec. 13 timeline

[Open the article in Sanity Studio](https://bdh-dec13.sanity.studio/structure/dec13)

## Editorial workflow

1. A project administrator opens [project settings](https://www.sanity.io/manage/project/c5wne0qs), chooses **Members** and invites each person by email. Use **Contributor** for drafting or **Editor** for publishing while those [roles](https://www.sanity.io/docs/user-guides/roles) are available. Each person accepts their invitation and signs in with the same account each time.
2. In **Opening**, edit the headline, byline, optional design credit, search description, introduction and first photo. Leave **Search description** blank to omit the meta description. The design credit appears directly below the byline. The photo runs immediately after the introduction.
3. In **Timeline**, select a month to edit its lead photo or open its dated entries. Add paragraphs and links in the body field. Use one entry per date. The page sorts dates and months chronologically and omits empty months.
4. Upload each image at its original proportions. Fill in the caption, credit and alt text. The credit link is optional. **Closing** holds the last photograph.
5. Open **Preview** and check both **Full width** and **Phone**. Missing monthly photos show reminders in Studio and leave no placeholder on the public page.
6. Coordinate with other editors before selecting **Publish**. Everyone edits one shared draft. Publishing makes the entire current revision public, including any unfinished changes in other tabs. A published document can be queried publicly even before the Herald page launches.

## Site and Studio

The article is the single `dec13` document in the `production` dataset of project `c5wne0qs`. Studio stores unpublished work as `drafts.dec13`. The site requests only the published document and listens for changes via Sanity's [Live Content API](https://www.sanity.io/docs/http-reference/live). The reader needs JavaScript. No API token belongs in these site files.

The article and Studio deploy separately. For the first launch, include the article HTML, CSS, JS and assets in the Herald site release. Once that version is online, editors can update the story through **Publish** without a new Git deployment. If the article is unpublished, the hosted page displays an unavailable message.

The browser tab follows the published headline. Messages reads static link previews. If the headline or opening photo changes, update the HTML title and Open Graph tags in both the [article](../index.html) and the [old address's redirect](../../../12/dec13/index.html), then redeploy the site.

Run these commands from this directory using Node 24.15 or newer.

```sh
npm ci
npx sanity login
npm run check
npm run dev
```

- `npm run draft` uses your signed-in account to refresh the optional local file preview. Open the parent `index.html` directly in a browser. The snapshot is gitignored and can contain unpublished copy. Keep it off web servers and out of deployments.
- `npm run build` builds Studio and copies the article shell, link preview metadata, rendering code, styles and masthead into its preview. The draft stays in Sanity. Restart the dev server through `npm run dev` after changing those files.
- `npm run deploy` updates the hosted Studio, schema and preview. Use it after changing the editor or preview layout. This command does not publish the article.
