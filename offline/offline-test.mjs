// End-to-end test starting with an empty browser and no pre-filled answers.
// Run after npm run build:offline. Set CHROME_PATH for a nonstandard browser.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { PDFDocument } from 'pdf-lib'

const browser = await chromium.launch(process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH }
  : { channel: 'chrome' })
try {
  const page = await browser.newPage({viewport:{width:390,height:820},offline:true,reducedMotion:'reduce'})
  const errors = []
  page.on('pageerror', e=>errors.push(e.message))
  page.on('request', r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected network request')})
  await page.goto(new URL('./xustho-offline.html',import.meta.url).href)
  const button = name => page.getByRole('button',{name,exact:true}).first()
  const next = () => page.locator('.bar .primary').click()
  const topic = () => page.locator('.workspace').getAttribute('data-topic')
  const chart = page.locator('.chart')
  const none = () => chart.locator('.none-row').getByRole('button',{name:/None of these/}).first().click()
  const answer = async (...answers) => {
    const rows=chart.locator('.choice-row:visible')
    assert.equal(await rows.count(),answers.length,await topic())
    for(const [i,name] of answers.entries())await rows.nth(i).getByRole('button',{name,exact:true}).click()
    await next()
  }
  const fillNumbers = async (...values) => {
    const inputs=chart.locator('input[type=number]')
    assert.equal(await inputs.count(),values.length)
    for(const [i,v] of values.entries())await inputs.nth(i).fill(String(v))
    await next()
  }

  await page.locator('.desk .primary').click()
  assert.equal(await page.locator('#age').inputValue(),'')
  await page.locator('.identity input').first().fill('Synthetic A')
  await page.locator('#age').fill('43')
  await button('Female').click()
  await next()
  assert.equal(await topic(),'symptoms')
  await none()
  await none()
  assert.equal(await topic(),'onset')
  await none()
  await answer('No')
  await none()
  await none()
  await none()
  await answer('Not tested','No')
  await none()
  assert.equal(await topic(),'measures')
  await fillNumbers(124,80,122,78)
  await fillNumbers(162,63,79)
  await chart.locator('button.answer').first().click()
  await next()
  await answer('No','No','No','No','No','No')
  await none()
  await none()
  await answer('No medicines','No')
  await answer('No','No family history','Never','No')
  await button('Vegetarian').click()
  await chart.locator('.produce button').first().click()
  await chart.locator('.produce button').nth(1).click()
  await next()
  const foods = chart.locator('.matrix>div:has(button)')
  for(const [i,level] of [1,0,1,1,1,2,3,2,3].entries())await foods.nth(i).locator('button').nth(level).click()
  await answer('No')
  await button('Walking').click()
  await button('5').click()
  await button('30').click()
  await answer('150 min or more','Yes','Sedentary work')
  await none()
  await button('09:00 – 17:00').click()
  await button('22:00 – 06:00').click()
  await answer('No','No')

  await button('Approve plan').click()
  const [file] = await Promise.all([page.waitForEvent('download'),button('Download PDF').click()])
  const document = await PDFDocument.load(await readFile(await file.path()))
  assert.equal(document.getTitle(),'Diet & exercise chart')
  assert.ok(document.getPageCount()>0)
  assert.ok((await page.locator('.chartCopy').innerText()).includes('lai xaak'))
  await button('Finish visit').click()
  await button('Past visits').click()
  await page.locator('.past-row').first().click()
  await page.reload()
  await page.locator('.saveChart:enabled').waitFor()
  assert.deepEqual(errors,[])
  console.log('Blank visit, approval, offline PDF and saved visit reload passed.')
} finally {
  await browser.close()
}
