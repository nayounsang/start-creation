import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { _electron as electron } from 'playwright';

test('opens the app and keeps the preload API restricted', async () => {
  const app = await electron.launch({ args: ['.'] });

  try {
    const page = await app.firstWindow();
    await expect(
      page.getByRole('heading', { name: '앱이 실행되었습니다.' }),
    ).toBeVisible();
    await expect(page.getByTestId('app-version')).toHaveText('버전 0.1.0');
    await expect(
      page.evaluate(() => window.desktop.openExternal('https://example.com')),
    ).resolves.toBe(false);

    const report = await new AxeBuilder({ page }).setLegacyMode().analyze();
    expect(report.violations).toEqual([]);
  } finally {
    await app.close();
  }
});
