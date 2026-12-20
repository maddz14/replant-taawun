import { test, expect, type Page } from '@playwright/test'

test('U03 · dua tab meminta 4 ton saat kuota tersisa 6 ton', async ({ page, context }) => {
  const button = (p: Page, name: string) =>
    p.getByRole('button', { name, exact: true }).click({ timeout: 6500 })
  await page.goto('/#pengurus')
  await button(page, 'Buka contoh 5 ha')
  await page.locator('.tally summary').click()
  await page.fill('input[name=kg]', '8000')
  await button(page, 'Perbarui kuota')
  await expect(page.locator('.tally')).toContainText('12 ton')
  await page.locator('.parcel summary').nth(1).click()
  await button(page, 'Batalkan akses A02')
  await button(page, 'Konfirmasi pembatalan')
  await expect(page.locator('.tally')).toContainText('6 ton')
  const second = await context.newPage()
  await second.goto('/#pengurus')
  await button(second, 'Lanjutkan simulasi')
  await second.locator('.tally summary').click()
  await expect(second.locator('.tally')).toContainText('6 ton')
  await Promise.all([page, second].map((p) => button(p, 'Pesan kuota tambahan')))
  await expect
    .poll(
      async () =>
        (await page.locator('#staff-error').count()) + (await second.locator('#staff-error').count()),
    )
    .toBe(1)
  await expect(page.locator('.tally')).toContainText('2 ton')
  await expect(second.locator('.tally')).toContainText('2 ton')
})

test('D01 · pemeriksaan isi berkas dan pratinjau sementara', async ({ page }) => {
  await page.goto('/#dokumen')
  const file = page.getByLabel('Pilih berkas')
  await file.setInputFiles({
    name: 'salah.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('format salah'),
  })
  await expect(page.getByText(/Isi berkas tidak cocok/)).toBeVisible()
  const sample = await page.locator('.brand img').screenshot()
  await file.setInputFiles({ name: 'contoh.png', mimeType: 'image/png', buffer: sample })
  await expect(page.getByAltText('Bukti pilihan Anda')).toBeVisible()
  await page.getByRole('button', { name: 'Hapus', exact: true }).click()
  await expect(page.getByAltText('Bukti pilihan Anda')).toHaveCount(0)
  const local = await page.evaluate(() => JSON.stringify(localStorage))
  expect(local).not.toContain('contoh.png')
})
