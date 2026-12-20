import { test, expect, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import path from 'node:path'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
const visit = (page: Page, name: string) =>
  page
    .locator('a[href="#' + name + '"]:visible')
    .first()
    .click()
const shot = async (p: Page, name: string) => {
  if (process.env.SHOTS)
    await p.screenshot({ path: process.env.SHOTS + '/' + name + '.png', fullPage: true })
}
async function fits(page: Page) {
  const problems = await page.evaluate(() => {
    const visible = Array.from(
      document.querySelectorAll('button,a:not(.skip),summary,input:not([type=checkbox]),select,textarea'),
    ).filter((x) => x.getBoundingClientRect().width > 0)
    return [
      document.documentElement.scrollWidth > innerWidth ? 'overflow' : '',
      ...visible
        .filter((e) => {
          const r = e.getBoundingClientRect()
          return r.right > innerWidth + 1 || r.left < 0 || r.height < 55
        })
        .map((e) => e.outerHTML.slice(0, 130)),
    ].filter(Boolean)
  })
  expect.soft(problems, page.url() + ' ' + page.viewportSize()?.width).toEqual([])
}
test('public journeys, results and retained values', async ({ page }) => {
  await page.goto('/')
  await page.locator('.hero .primary').click()
  await page.getByText('Baca panduan lengkap').click()
  await page.getByText('Coba cari lahan').click()
  await page.locator('.plot').first().click()
  await page.getByText('Hitung untuk 1 ha').click()
  await expect(page.locator('#hasil')).toContainText('5 ton')
  await expect(page.locator('#hasil')).toContainText('4 ton')
  await page.fill('#luas', '3,5')
  await button(page, 'Hitung panen')
  await expect(page.locator('#hasil')).toContainText('14 ton')
  await visit(page, 'panduan')
  await button(page, 'Kembali')
  await expect(page.locator('#luas')).toHaveValue('3,5')
  for (const value of ['0', '-1', '2,2.2']) {
    await page.fill('#luas', value)
    await button(page, 'Hitung panen')
    await expect(page.locator('#invalid')).toContainText('lebih dari 0')
  }
  await visit(page, 'lahan')
  for (const index of [3, 4]) {
    await page.locator('.plot').nth(index).click()
    await expect(page.locator('#petak')).toContainText('Minta bantuan')
    await expect(page.locator('#petak')).not.toContainText('Hitung untuk')
  }
  await visit(page, 'bantuan')
  await expect(page.getByText(/petak A05/)).toBeVisible()
})
test('simulasi, A02 + ulang, persetujuan, bukti kurang, kekurangan, retur dan upah', async ({ page }) => {
  const click = (name: string) => button(page, name)
  const fill = (name: string, value: string) =>
    page
      .locator('[name="' + name + '"]:visible')
      .first()
      .fill(value)
  await page.goto('/#pengurus')
  await click('Buka contoh 5 ha')
  await expect(page.locator('.metric')).toHaveText('20 ton')
  await shot(page, 'staff')
  await page.locator('.parcel summary').nth(1).click()
  await click('Batalkan akses A02')
  await click('Konfirmasi pembatalan')
  await expect(page.locator('.metric')).toHaveText('14 ton')
  await expect(page.locator('.tally')).toContainText('3,5 ha')
  await click('Mulai ulang')
  await click('Buka contoh 5 ha')
  await click('2. Akad')
  await click('Tinjau draf')
  await click('Pengurus setuju')
  await click('Pembeli setuju')
  await fill('amount', '80000000')
  await click('Catat bukti pembayaran')
  await expect(page.locator('.staff-grid')).toContainText('Jumlah tidak cocok')
  await fill('reason', 'Periksa mutasi sebenarnya')
  await click('Catat bukti pembayaran')
  await page.locator('.tick').first().click()
  await click('Aktifkan akad simulasi')
  await click('Lanjut ke panen')
  await click('Simpan hasil panen')
  await expect(page.locator('.staff-grid')).toContainText('Rp12.000.000')
  await page.locator('.tick').first().click()
  await click('Catat pembelian')
  await expect(page.getByLabel('Bobot kiriman (kg)')).toHaveValue('20000')
  await click('Kirim jagung')
  await page.getByLabel('Diterima pembeli (kg)').fill('19500')
  await fill('reason', 'Kadar air')
  await click('Catat penerimaan')
  await expect(page.locator('.metric')).toHaveText('500 kg')
  await page.locator('.tick').first().click()
  await click('Catat pembelian')
  await click('Kirim jagung')
  await click('Catat penerimaan')
  await expect(page.locator('.metric')).toHaveText('0 kg')
  await fill('returnReason', 'Dipisahkan untuk diperiksa')
  await click('Simpan penanganan')
  await expect(page.locator('.staff-grid')).toContainText(
    'Penanganan retur tersimpan · Dipisahkan untuk diperiksa',
  )
  await click('Lanjut ke hak anggota')
  await click('Catat pembayaran upah')
  await click('Saya sudah menerima')
  await click('Lanjut ke laporan')
  await page.locator('.tick:visible').first().click()
  await click('Simpan pengeluaran')
  await expect(page.locator('.work-area')).toContainText('Rp15.000.000')
  await expect(page.getByRole('heading', { name: 'Semua kewajiban tercatat' })).toBeVisible()
  await page.locator('.tick:visible').first().click()
  await click('Tutup simulasi')
  await expect(page.getByText('Simulasi selesai', { exact: true })).toBeVisible()
  await shot(page, 'report')
})
test('mobile verification and decline', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 770 })
  await page.goto('/#pengurus')
  await page.locator('.text-toggle').click()
  await button(page, 'Mulai dari pemeriksaan')
  await page.locator('.parcel summary').first().click()
  await fits(page)
  await page.locator('.tick').first().click()
  await button(page, 'Simpan pemeriksaan')
  await page.locator('.decision').first().getByText('Menolak').click()
  const selected = page.locator('.parcel[open]').first()
  await expect(selected.getByText(/Kecocokan ditolak/)).toBeVisible()
  await expect(selected.getByRole('combobox')).toHaveValue('G-04')
  await selected.getByRole('checkbox').check()
  await expect(selected.getByRole('checkbox')).toBeChecked()
  await button(page, 'Simpan pemeriksaan')
  await page.locator('.decision').first().getByText('Setuju').click()
  await page.locator('.decision').nth(1).getByText('Setuju').click()
  await expect(page.locator('.metric')).toHaveText('4 ton')
  await fits(page)
  await button(page, '2. Akad')
  await fits(page)
})
test('video, bad file, fallback and local captions', async ({ page }) => {
  await page.goto('/#video')
  await shot(page, 'video')
  const vid = page.locator('video')
  await expect(vid).toHaveJSProperty('paused', true)
  await vid.evaluate(async (v: HTMLVideoElement) => {
    await v.play()
    v.pause()
  })
  await expect.poll(() => vid.evaluate((v: HTMLVideoElement) => v.textTracks[0].cues?.length)).toBe(13)
  await page.locator('summary:visible').first().click()
  const file = page.locator('input[type=file]').first()
  await file.setInputFiles({ name: 'bad.mp4', mimeType: 'video/mp4', buffer: Buffer.from('bad video') })
  await vid.evaluate(async (v: HTMLVideoElement) => {
    await v.play().catch(() => {})
  })
  await expect(page.getByText('Video belum bisa diputar')).toBeVisible()
  await file.setInputFiles(path.resolve('public/panduan.mp4'))
  await page.locator('input[type=file]').nth(1).setInputFiles(path.resolve('public/panduan.vtt'))
  await page.locator('textarea').fill('Teks lokal')
  await button(page, 'Baca transkrip')
  await expect(page.locator('#teks')).toContainText('Teks lokal')
  await file.setInputFiles(path.resolve('public/panduan.mp4'))
  await expect(page.locator('track')).toHaveCount(0)
  await expect(page.locator('textarea')).toHaveValue('')
})
test('viewport sweep for normal and large text', async ({ page }) => {
  await page.goto('/')
  for (const w of [1440, 1024, 768, 390, 360, 320]) {
    await page.setViewportSize({ width: w, height: 820 })
    for (let i = 0; i < 2; i++) {
      for (const route of [
        'beranda',
        'panduan',
        'lahan',
        'hitung',
        'video',
        'bantuan',
        'formulir',
        'pengurus',
      ]) {
        await page.goto('/#' + route)
        await expect(page.locator('main h1:visible')).toHaveCount(1)
        await page.evaluate(() => document.fonts.ready)
        await fits(page)
        if (route === 'beranda' && [1440, 768, 320].includes(w)) await shot(page, route + w + '-' + i)
      }
      await page.locator('.text-toggle').click()
    }
  }
})
test('accessibility scan', async ({ page }) => {
  for (const route of [
    'beranda',
    'panduan',
    'lahan',
    'hitung',
    'video',
    'bantuan',
    'formulir',
    'pengurus',
  ]) {
    await page.goto('/#' + route)
    await page.locator('main h1:visible').waitFor()
    const r = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect
      .soft(
        r.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        route,
      )
      .toEqual([])
  }
})

test('keyboard navigation and print views', async ({ page }) => {
  await page.goto('/')
  await page.locator('.text-toggle').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('html')).toHaveClass('big')
  await page.keyboard.press('Tab')
  await expect(page.locator('.hero .primary')).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.locator('.steps li')).toHaveCount(5)
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('header')).toBeHidden()
  await expect(page.locator('.steps li').last()).toBeVisible()
  await page.goto('/#formulir')
  await expect(page.locator('.paper')).toBeVisible()
  await page.emulateMedia({ media: 'screen' })
  await visit(page, 'pengurus')
  await button(page, 'Buka contoh 5 ha')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.print-report')).toBeVisible()
  await expect(page.locator('.print-report .trail li')).toHaveCount(3)
  await expect(page.locator('.work-area')).toBeHidden()
})
