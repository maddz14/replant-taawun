import { test, expect, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
const click = (p: Page, name: string) =>
  p.getByRole('button', { name, exact: true }).first().click({ timeout: 5500 })
const pages = [
  'simulasi',
  'masuk',
  'daftar',
  'pekebun',
  'dokumen',
  'lapangan',
  'kalender',
  'kegiatan',
  'pendapatan',
  'bursa',
  'risiko',
  'kas',
  'telaah',
  'konten',
]
test('U09 U13 U16 · daftar, simpan, kirim luring, ganti bukti dan verifikasi', async ({
  page,
  context,
}) => {
  await page.goto('/#daftar')
  await click(page, 'Isi dengan data contoh')
  await page.getByRole('checkbox').check()
  await click(page, 'Lanjut')
  await expect(page.getByText('Langkah 2 dari 4')).toBeVisible()
  await page.locator('[name=effective]').fill('1,6')
  await click(page, 'Lanjut')
  await expect(page.getByText(/Luas harus positif/)).toBeVisible()
  await page.locator('[name=effective]').fill('1,2')
  await click(page, 'Simpan sementara')
  await page.click('.text-toggle')
  await page.goto('/#video')
  await page.goto('/#daftar')
  await expect(page.locator('[name=effective]')).toHaveValue('1,2')
  await click(page, 'Lanjut')
  await click(page, 'Coba izin buram')
  await click(page, 'Lanjut')
  await context.setOffline(true)
  await click(page, 'Kirim')
  await expect(page.getByText('Tersimpan di perangkat', { exact: true })).toBeVisible()
  await context.setOffline(false)
  await expect(page.getByText(/Diterima koperasi · Simulasi/)).toBeVisible()
  await page.goto('/#lapangan')
  await click(page, 'Periksa bukti')
  await click(page, 'Minta perbaikan')
  await page.goto('/#dokumen')
  await click(page, 'Gunakan contoh jelas')
  await click(page, 'Kirim versi 2')
  await expect(page.getByText('Versi 2 diterima')).toBeVisible()
  await page.goto('/#lapangan')
  await click(page, 'Periksa bukti')
  await click(page, 'Verifikasi bukti')
  await page.goto('/#dokumen')
  await expect(page.getByText('Terverifikasi', { exact: true })).toHaveCount(1)
  await expect(page.getByText('Riwayat bukti (2)')).toHaveCount(1)
  await page.reload()
  await expect(page.getByText('C01 · Rini')).toHaveCount(1)
})
test('U11 U12 · perubahan, persetujuan, penguncian, satu kasus, rekap', async ({ page }) => {
  await page.goto('/#bursa')
  await expect(page.locator('.figure')).toContainText('Rp18.000.000')
  await page.locator('select').first().selectOption('tidak')
  await expect(page.getByText('Kirim permintaan')).toBeDisabled()
  await page.locator('select').first().selectOption('ya')
  await click(page, 'Kirim permintaan')
  await click(page, 'Tawarkan')
  await click(page, 'Pembeli setuju')
  await click(page, 'Ajukan perubahan')
  await page.fill('[name=price]', '5200')
  await click(page, 'Kirim perubahan')
  await expect(page.locator('.diff')).toContainText('Rp5.200')
  await expect(page.getByRole('button', { name: 'Pembeli setuju' })).toBeEnabled()
  await click(page, 'Pengurus setuju')
  await click(page, 'Pembeli setuju')
  await click(page, 'Periksa pembayaran')
  await click(page, 'Catat bukti pembayaran')
  await page.locator('.tick').first().click()
  await click(page, 'Aktifkan akad simulasi')
  await click(page, 'Lanjut ke panen')
  await click(page, 'Simpan hasil panen')
  await page.goto('/#risiko')
  await expect(page.getByText('Pasokan kurang 2.000 kg')).toHaveCount(1)
  await expect(page.getByText(/Perlu Rp12.000.000/)).toBeVisible()
  await page.goto('/#bursa')
  await expect(page.getByText('Akad aktif dan terkunci')).toBeVisible()
  await expect(page.getByText('Ajukan perubahan')).toHaveCount(0)
  await page.goto('/#kas')
  const download = page.waitForEvent('download', { timeout: 5000 })
  await click(page, 'Unduh kas CSV')
  expect((await download).suggestedFilename()).toMatch(/csv$/)
})
test('U10 U15 · bebas menolak, persetujuan, dampak dan tindak lanjut', async ({ page }) => {
  await page.goto('/#kalender')
  await click(page, 'Tolak petak')
  await expect(page.getByText(/Anda menolak petak/)).toBeVisible()
  await expect(page.getByText(/di luar kuota Januari/)).toBeVisible()
  await expect(page.getByText('0 ha disetujui')).toBeVisible()
  await click(page, 'Saya berminat')
  await click(page, 'Terima dan cek izin')
  await click(page, 'Setuju')
  await expect(page.getByText('0 ha disetujui')).toBeVisible()
  await click(page, 'Setuju')
  await expect(page.getByText('1 ha disetujui')).toBeVisible()
  await page.goto('/#pendapatan')
  await expect(page.locator('.figure')).toContainText('50%')
  await page.fill('[name=before]', '3000000')
  await expect(page.locator('.figure')).not.toContainText('%')
  await page.goto('/#kegiatan')
  await page.locator('select').first().selectOption({ label: 'Laporkan kerusakan' })
  await page.fill('[name=cause]', 'Banjir')
  await page.fill('textarea', 'Akar terendam')
  await click(page, 'Kirim laporan')
  await page.goto('/#risiko')
  await page.fill('[name=value]', '2027-05-02')
  await click(page, 'Jadwalkan kunjungan')
  await page.fill('[name=value]', 'Peninjauan selesai, BA-01')
  await click(page, 'Tutup kasus')
  await expect(page.getByText(/K-001 · Selesai/)).toBeVisible()
})
test('v3 · 320, 360, 768, desktop, teks besar dan normal', async ({ page }) => {
  await page.goto('/#simulasi')
  const violations: string[] = []
  for (const width of [320, 360, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    for (const big of [false, true]) {
      for (const id of pages) {
        await page.goto('/#' + id)
        await page.waitForSelector('main.' + id + '-page h1:visible', { timeout: 5000 })
        await page.evaluate(() => document.fonts.ready)
        const bad = await page.evaluate(() => {
          const touched = Array.from(
            document.querySelectorAll(
              'button,a:not(.skip),summary,input:not([type=checkbox]),select,textarea',
            ),
          ).filter((el) => {
            const r = el.getBoundingClientRect()
            return r.width > 0 && (r.height < 55 || r.left < 0 || r.right > innerWidth + 1)
          })
          const max = document.documentElement.scrollWidth
          return [
            ...(max > innerWidth ? ['overflow ' + max] : []),
            ...touched.map((e) => e.outerHTML.slice(0, 75)),
          ]
        })
        if (bad.length) violations.push(id + ' ' + width + ' ' + big + ' ' + bad.join(','))
      }
      await page.locator('.text-toggle').click()
    }
  }
  expect(violations).toEqual([])
})
test('v3 · aksesibilitas WCAG A dan AA', async ({ page }) => {
  for (const id of pages) {
    await page.goto('/#' + id)
    await page.waitForSelector('main.' + id + '-page h1:visible')
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect
      .soft(
        results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        id,
      )
      .toEqual([])
  }
})
