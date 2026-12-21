// F2: a contact channel missing from Site Settings is omitted, not rendered as
// an empty tel:/mailto: link. Each link to a settings value must be guarded.
import test from 'node:test'
import { homeContacts } from '../src/lib/homeShowcase.js'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const files = ['components/Footer.jsx', 'pages/PrivacyPolicyPage.jsx', 'components/ListingDisclosure.jsx', 'pages/ContactPage.jsx']

for (const file of files) {
  test(`${file} renders phone and email links only when Site Settings provide them`, async () => {
    const source = await readFile(new URL(`../src/${file}`, import.meta.url), 'utf8')
    const links = [...source.matchAll(/href=\{(tel|`mailto:\$\{email\}`|'mailto:' \+ email)\}/g)]
    assert.ok(links.length > 0, 'expected contact links')
    for (const link of links) {
      const guard = link[1] === 'tel' ? /\{(tel|phone) && /g : /\{email && /g
      const before = source.slice(Math.max(0, link.index - 2000), link.index)
      const opened = [...before.matchAll(guard)].length
      assert.ok(opened > 0, `${file}: unguarded ${link[1]} link`)
    }
  })
}

test('the static business data does not publish opening hours that the site does not show', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8')
  const data = JSON.parse(html.split('<script type="application/ld+json">')[1].split('</script>')[0])
  const { weekdays, saturday, sunday } = homeContacts().hours
  const format = time => time.replace(' – ', '-')
  assert.equal(saturday, sunday)
  assert.deepEqual(data.openingHours, ['Mo-Fr ' + format(weekdays), 'Sa-Su ' + format(saturday)])
})

