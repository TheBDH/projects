import {defineArrayMember, defineField, defineType, type ValidationContext} from 'sanity'

const choices = Array.from({length: 13}, (_, i) => {
  const date = new Date(Date.UTC(2025, 11 + i, 1))
  return {
    title: date.toLocaleDateString('en-US', {month: 'long', year: 'numeric', timeZone: 'UTC'}),
    value: date.toISOString().slice(0, 7),
  }
})

const prose = defineType({
  name: 'prose',
  title: 'Paragraphs',
  type: 'array',
  of: [defineArrayMember({
    type: 'block',
    styles: [{title: 'Paragraph', value: 'normal'}],
    lists: [],
    marks: {
      decorators: [{title: 'Bold', value: 'strong'}, {title: 'Italic', value: 'em'}],
      annotations: [{
        name: 'link', title: 'Link', type: 'object',
        fields: [defineField({
          name: 'href', title: 'URL', type: 'url',
          validation: rule => rule.required().uri({scheme: ['http', 'https']}),
        })],
      }],
    },
  })],
  validation: rule => rule.required().min(1).custom((blocks: {children?: {text?: string}[]}[] | undefined) =>
    blocks?.some(block => block.children?.some(span => span.text?.trim()))
      || 'Enter at least one paragraph.'),
})

function requireWhenUploaded(value: string | undefined, {parent}: ValidationContext) {
  return !(parent as {asset?: unknown} | undefined)?.asset || !!value?.trim() || 'Required for this photograph.'
}

const photograph = defineType({
  name: 'photograph',
  title: 'Photograph',
  type: 'image',
  options: {hotspot: false},
  fields: [
    defineField({name: 'caption', title: 'Caption', type: 'text', rows: 2,
      validation: rule => rule.custom(requireWhenUploaded)}),
    defineField({name: 'credit', title: 'Photographer / credit', type: 'string',
      validation: rule => rule.custom(requireWhenUploaded)}),
    defineField({name: 'alt', title: 'Alt text', type: 'string',
      description: 'Describe what is visible for readers using a screen reader.',
      validation: rule => rule.custom(requireWhenUploaded)}),
    defineField({name: 'creditUrl', title: 'Credit link (optional)', type: 'url',
      validation: rule => rule.uri({scheme: ['http', 'https']})}),
  ],
})

const entry = defineType({
  name: 'timelineEntry',
  type: 'object',
  title: 'Dated entry',
  fields: [
    defineField({
      name: 'date', type: 'date', title: 'Date', options: {dateFormat: 'MMMM D, YYYY'},
      validation: rule => rule.required(),
    }),
    defineField({name: 'body', type: 'prose', title: 'Article text'}),
  ],
  preview: {
    select: {date: 'date', first: 'body.0.children.0.text'},
    prepare({date, first}) {
      const title = date ? new Date(date).toLocaleDateString('en-US', {
        month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
      }) : 'Choose a date'
      return {title, subtitle: first}
    },
  },
})

type Month = {month?: string, entries?: {date?: string}[]}

const month = defineType({
  name: 'timelineMonth',
  type: 'object',
  title: 'Month',
  fields: [
    defineField({name: 'month', type: 'string', title: 'Month', options: {list: choices},
      validation: rule => rule.required()}),
    defineField({
      name: 'photo', type: 'photograph', title: 'Lead photograph',
      description: 'Shown beside this month on desktop and above its entries on mobile.',
      validation: rule => rule.custom((value: {asset?: unknown} | undefined) =>
        !!value?.asset || 'This month still needs a photograph.').warning(),
    }),
    defineField({
      name: 'entries', type: 'array', title: 'Dated entries',
      of: [defineArrayMember({type: 'timelineEntry'})],
      options: {sortable: false},
      validation: rule => rule.required().min(1).custom((entries, context) => {
        const {month} = context.parent as Month
        const dates = (entries as Month['entries'])?.map(e => e.date).filter(Boolean) ?? []
        const mismatch = dates.find(date => month && !date?.startsWith(month + '-'))
        if (mismatch) return mismatch + ' is outside this month. Move it or correct the date.'
        return new Set(dates).size === dates.length || 'Combine paragraphs for the same date in one entry.'
      }),
    }),
  ],
  preview: {
    select: {month: 'month', entries: 'entries', media: 'photo'},
    prepare({month, entries, media}) {
      const title = choices.find(choice => choice.value === month)?.title || 'Choose a month'
      const count = entries?.length || 0
      return {title, subtitle: count + (count === 1 ? ' entry' : ' entries') + (media?.asset ? '' : ' · Needs photo'), media}
    },
  },
})

const article = defineType({
  name: 'timelineArticle',
  title: 'Dec. 13 timeline',
  type: 'document',
  groups: [
    {name: 'opening', title: 'Opening', default: true},
    {name: 'timeline', title: 'Timeline'},
    {name: 'closing', title: 'Closing'},
  ],
  fields: [
    defineField({name: 'headline', title: 'Headline', type: 'string', group: 'opening',
      validation: rule => rule.required()}),
    defineField({name: 'byline', title: 'Byline', type: 'string', group: 'opening',
      description: 'Include “By” before the names.', validation: rule => rule.required()}),
    defineField({name: 'designCredit', title: 'Design credit', type: 'string', group: 'opening',
      description: 'This line appears below the byline. Leave blank to hide it.'}),
    defineField({name: 'description', title: 'Search description', type: 'text', rows: 2, group: 'opening',
      description: 'Optional. Leave blank to omit the meta description. Search engines may still show a snippet from the article.'}),
    defineField({name: 'intro', title: 'Introductory paragraphs', type: 'prose', group: 'opening'}),
    defineField({name: 'openingPhoto', title: 'Photo after the introduction', type: 'photograph', group: 'opening',
      validation: rule => rule.required().assetRequired()}),
    defineField({
      name: 'months', title: 'Months', type: 'array', group: 'timeline',
      description: 'Open a month to edit its photo and dates. The article orders months and dates chronologically.',
      options: {sortable: false},
      of: [defineArrayMember({type: 'timelineMonth'})],
      validation: rule => rule.required().min(1).custom((months: Month[] | undefined) => {
        const keys = months?.map(item => item.month).filter(Boolean) ?? []
        return new Set(keys).size === keys.length || 'Use a single section for each month.'
      }),
    }),
    defineField({name: 'closingPhoto', title: 'Photo after the last entry', type: 'photograph', group: 'closing',
      validation: rule => rule.required().assetRequired()}),
  ],
  preview: {select: {title: 'headline', subtitle: 'byline', media: 'openingPhoto'}},
})

export const schemaTypes = [article, month, entry, photograph, prose]
