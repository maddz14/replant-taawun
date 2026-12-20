import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
test('standalone file runs with no network', async ({ page, context }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  // Supply only the single HTML file. All other requests must work with the network disabled.
  const local = 'https://offline.test/REPLANT-TAAWUN.html'
  const body = readFileSync(resolve('REPLANT-TAAWUN.html'))
  await page.route(local, (r) => r.fulfill({ status: 200, contentType: 'text/html', body }))
  page.on('request', (r) => {
    if (r.url().startsWith('http') && r.url() !== local) errors.push(r.url())
  })
  await context.setOffline(true)
  await page.goto(local)
  await page.locator('.hero .primary').click({ timeout: 6000 })
  const video = page.locator('video')
  await video.evaluate(async (v: HTMLVideoElement) => {
    await v.play()
    v.pause()
  })
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.textTracks[0].cues?.length)).toBe(13)
  await page.getByText('Baca panduan lengkap').click()
  await page.getByText('Coba cari lahan').click()
  await page.locator('.plot').first().click()
  await page.getByText('Hitung untuk 1 ha').click()
  await expect(page.locator('#hasil')).toContainText('4 ton')
  await page.locator('footer a').click()
  await page.getByRole('button', { name: 'Buka contoh 5 ha', exact: true }).click()
  await expect(page.locator('.metric')).toHaveText('20 ton')
  await page.reload()
  await page.getByText('Lanjutkan simulasi').click()
  await expect(page.locator('.metric')).toHaveText('20 ton')
  expect(errors).toEqual([])
})
test('offline guide after first visit to built site', async ({ page, context }) => {
  test.skip(!process.env.BASE_URL)
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await context.setOffline(true)
  await page.reload()
  await page.locator('.hero .outline').click()
  await expect(page.locator('.steps li')).toHaveCount(5)
  await page.getByText('Buka formulir kertas').click()
  await expect(page.locator('.paper p')).toHaveCount(13)
})
test('U16 · video hemat data tersimpan dan bisa diputar setelah jaringan putus', async ({
  page,
  context,
}) => {
  test.skip(!process.env.BASE_URL)
  await page.goto('/#video')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.getByRole('button', { name: 'Simpan video untuk luring' }).click()
  await expect(page.getByText(/Video hemat data tersimpan/)).toBeVisible()
  await page.locator('.text-toggle').click()
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('html')).toHaveClass('big')
  await expect(page.locator('video')).toHaveAttribute('src', /^blob:/)
  await page.locator('video').evaluate(async (v: HTMLVideoElement) => {
    await v.play()
    v.pause()
  })
  await page.getByText('Baca panduan lengkap').click()
  await expect(page.locator('.steps li')).toHaveCount(5)
})
