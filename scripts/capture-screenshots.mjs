import { chromium } from 'playwright';
import { mkdir } from 'fs/promises';
import { existsSync } from 'fs';

const SCREENS = [
  { path: '/', name: '01-overview' },
  { path: '/employees', name: '02-employees' },
  { path: '/role-matrix', name: '03-role-matrix' },
  { path: '/lifecycle', name: '04-jml-lifecycle' },
  { path: '/provisioning', name: '05-provisioning' },
  { path: '/access-requests', name: '06-access-requests' },
  { path: '/access-reviews', name: '07-access-reviews' },
  { path: '/audit-log', name: '08-audit-log' },
  { path: '/connectors', name: '09-connectors' },
  { path: '/agents', name: '10-agents' },
  { path: '/settings', name: '11-settings' },
];

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const OUTPUT_DIR = './penpot-screenshots';

async function main() {
  if (!existsSync(OUTPUT_DIR)) {
    await mkdir(OUTPUT_DIR, { recursive: true });
  }

  console.log('Launching browser...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log(`Navigating to ${BASE_URL}...`);
  await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 15000 }).catch(() => {
    console.log('Initial load timed out, continuing anyway...');
  });

  for (const screen of SCREENS) {
    const url = `${BASE_URL}${screen.path}`;
    const filePath = `${OUTPUT_DIR}/${screen.name}.png`;

    console.log(`Capturing ${screen.name}...`);
    await page.goto(url, { waitUntil: 'networkidle', timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(1000);
    await page.screenshot({ path: filePath, fullPage: false });
    console.log(`  Saved: ${filePath}`);
  }

  await browser.close();
  console.log(`\nDone! ${SCREENS.length} screenshots saved to ${OUTPUT_DIR}/`);
  console.log('Import these PNG files into Penpot as images, then add prototype links between them.');
}

main().catch(console.error);
