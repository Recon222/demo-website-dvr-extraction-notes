// Copies the fields the homepage shows out of the shared feature catalog.
// The catalog also carries review material (screens, evidence paths, status)
// that has no business in a client bundle.
//
//   node scripts/showcase/sync-catalog.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const source = JSON.parse(readFileSync('docs/concepts/v2/feature-catalog.json', 'utf8'))
const groups = source.groups.map(group => ({
  slug: group.slug,
  label: group.label,
  blurb: group.blurb,
  features: group.features.map(({ slug, label, title, copy, short }) => ({ slug, label, title, copy, short })),
}))
writeFileSync('components/showcase/features.json', JSON.stringify({ generatedFrom: source.generatedFrom, groups }, null, 2) + '\n')
console.log(groups.reduce((n, g) => n + g.features.length, 0) + ' features in ' + groups.length + ' groups')
