import { existsSync } from 'node:fs';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/** Where Chrome or Edge usually is, when CHROME_PATH is not set. */
const BROWSERS = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];
/** For each step. The first load of a development server is slow. */
const STEP_MS = 30_000;

/** The little of the page's world that the code run inside it touches. */
interface PageWorld {
  renderPrescription?: (data: unknown) => void;
  requestAnimationFrame: (done: () => void) => void;
  document: {
    fonts: { ready: Promise<unknown> };
    images: ArrayLike<{ decode(): Promise<void> }>;
  };
}

/**
 * Makes PDF files with the browser of this server. The web app's print page
 * draws the prescription, so the file looks like what the doctor previewed.
 * The data is handed to that page directly: it never travels in an address.
 */
@Injectable()
export class PdfRendererService {
  /** One browser at a time: each one costs a few hundred megabytes. */
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly config: ConfigService) {}

  prescription(view: object): Promise<Buffer> {
    const job = this.queue.then(() => this.print(view));
    this.queue = job.catch(() => undefined);
    return job;
  }

  private async print(view: object): Promise<Buffer> {
    // Loaded on first use: the package is an ES module and rarely needed.
    const { launch } = await import('puppeteer-core');
    const browser = await launch({
      executablePath: this.browserPath(),
      headless: true,
      protocolTimeout: STEP_MS,
    });
    try {
      const page = await browser.newPage();
      page.setDefaultTimeout(STEP_MS);
      await page.setViewport({ width: 1200, height: 1600 });
      const web =
        this.config.get<string>('WEB_URL')?.replace(/\/$/, '') ||
        'http://localhost:3000';
      await page.goto(`${web}/print/prescription`, { waitUntil: 'load' });
      await page.waitForFunction('typeof renderPrescription === "function"');
      await page.evaluate(
        (data) =>
          (globalThis as unknown as PageWorld).renderPrescription?.(data),
        JSON.parse(JSON.stringify(view)) as Record<string, unknown>,
      );
      await page.waitForSelector('.rx-page');
      // A missing pad or signature fails here, so no half file is kept.
      await page.evaluate(async () => {
        const world = globalThis as unknown as PageWorld;
        await world.document.fonts.ready;
        await Promise.all(
          Array.from(world.document.images, (image) => image.decode()),
        );
        await new Promise<void>((done) =>
          world.requestAnimationFrame(() => world.requestAnimationFrame(done)),
        );
      });
      return Buffer.from(
        await page.pdf({ preferCSSPageSize: true, printBackground: true }),
      );
    } finally {
      await browser.close();
    }
  }

  private browserPath(): string {
    const path =
      this.config.get<string>('CHROME_PATH') || BROWSERS.find(existsSync);
    if (!path) throw new Error('No Chrome or Edge found: set CHROME_PATH');
    return path;
  }
}
