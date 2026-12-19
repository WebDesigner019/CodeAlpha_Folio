// Generate a small SVG sprite for just the icons used by this application.
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
const { icons } = createRequire(import.meta.url)('lucide')
const names =
  'heart user-round shopping-bag search arrow-up-right arrow-left arrow-right x plus minus trash-2 check truck chevron-down arrow-up ruler package zoom-in zoom-out'.split(
    ' ',
  )
const symbols = names.map((name) => {
  const key = name.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase()).replaceAll('-', '')
  const node = icons[key]
  if (!node) throw Error('Unknown icon ' + name)
  const paths = node[2]
    .map(([tag, attrs]) => {
      const attributes = Object.entries(attrs)
        .map(([name, value]) => name + '="' + value + '"')
        .join(' ')
      return '<' + tag + ' ' + attributes + '/>'
    })
    .join('')
  return '<symbol id="' + name + '" viewBox="0 0 24 24">' + paths + '</symbol>'
})
const license = readFileSync('node_modules/lucide/LICENSE', 'utf8')
writeFileSync(
  'public/icons.svg',
  '<svg xmlns="http://www.w3.org/2000/svg">\n<!-- ' +
    license +
    ' -->\n' +
    symbols.join('\n') +
    '\n</svg>\n',
)
