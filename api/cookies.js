import puppeteer from 'puppeteer';
import middleware from './_common/middleware.js';
import { httpGet, maskCookies } from './_common/http.js';

const getPuppeteerCookies = async (url) => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    const userAgent = (await browser.userAgent()).replace('HeadlessChrome', 'Chrome');
    await page.setUserAgent({ userAgent });
    // Give the page a few seconds, then keep whatever cookies it has set by then
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 3000 });
    return (await browser.cookies()).map(({ name, domain, path, secure, httpOnly, sameSite }) => ({
      name,
      domain,
      path,
      secure,
      httpOnly,
      sameSite,
    }));
  } finally {
    await browser.close();
  }
};

const cookieHandler = async (url) => {
  try {
    const response = await httpGet(url, {
      redirect: 'manual',
      headersOnly: true,
      validateStatus: () => true,
    });
    const clientCookies = await getPuppeteerCookies(url).catch(() => null);
    return {
      pageUrl: url,
      statusCode: response.status,
      headerCookies: maskCookies(response.headers['set-cookie']),
      clientCookies: clientCookies || [],
      browserCompleted: clientCookies !== null,
    };
  } catch {
    return { error: '未能读取首次响应的 Cookie，请检查网址或稍后重试。' };
  }
};

export const handler = middleware(cookieHandler);
export default handler;
