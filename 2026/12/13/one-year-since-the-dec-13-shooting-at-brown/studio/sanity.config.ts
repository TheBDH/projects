import {defineConfig, defineSingleton} from 'sanity'
import {structureTool} from 'sanity/structure'
import {ArticlePreview} from './ArticlePreview'
import {schemaTypes} from './schema'

const article = defineSingleton({
  documentId: 'dec13',
  schemaType: 'timelineArticle',
  title: 'Dec. 13 timeline',
})

export default defineConfig({
  name: 'default',
  title: 'The Brown Daily Herald · Dec. 13',
  projectId: 'c5wne0qs',
  dataset: 'production',
  schema: {types: schemaTypes},
  document: {singletons: [article]},
  plugins: [
    structureTool({
      structure: (S) => S.list().title('The Brown Daily Herald').items([
        S.listItem().singleton('dec13').child(
          S.document().singleton('dec13').views([
            S.view.form().title('Edit'),
            S.view.component(ArticlePreview).title('Preview').id('preview'),
          ]),
        ),
      ]),
    }),
  ],
})
