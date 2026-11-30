const http = require('http');
const fs = require('fs');
const path = require('path');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const addContext = require('mochawesome/addContext');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const SCREENSHOTS_DIR = path.join(ROOT_DIR, 'reports', 'screenshots');
const SLOW_MO_MS = parseInt(process.env.SLOW_MO || '0', 10);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

let serverInstance = null;
let serverUrl = null;

/**
 * Inicia un servidor HTTP estático local para servir la aplicación bajo prueba
 * evitando restricciones de localStorage/sessionStorage del protocolo file://.
 */
async function startServer() {
  if (serverUrl) return serverUrl;

  serverInstance = http.createServer((req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    const safePath = reqPath === '/' ? '/index.html' : reqPath;
    const filePath = path.join(ROOT_DIR, safePath);

    if (!filePath.startsWith(ROOT_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(content);
    });
  });

  await new Promise((resolve) => {
    serverInstance.listen(0, '127.0.0.1', () => {
      const { port } = serverInstance.address();
      serverUrl = `http://127.0.0.1:${port}`;
      serverInstance.unref();
      resolve();
    });
  });

  return serverUrl;
}

/**
 * Crea una instancia de Google Chrome WebDriver.
 * Usa HEADLESS=true si se desea ejecución sin ventana visible.
 */
async function createDriver() {
  const options = new chrome.Options();
  options.addArguments('--window-size=1280,900', '--no-sandbox', '--disable-dev-shm-usage');
  options.setPageLoadStrategy('eager');
  if (process.env.HEADLESS === 'true') {
    options.addArguments('--headless=new');
  }

  const driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(options)
    .build();

  await driver.manage().setTimeouts({ implicit: 3000, pageLoad: 30000 });
  return driver;
}

/**
 * Abre la aplicación limpiando localStorage y sessionStorage para aislar cada prueba.
 */
async function openAppClean(driver, url) {
  await driver.get(url);
  await driver.executeScript('localStorage.clear(); sessionStorage.clear();');
  await driver.get(url);
  await waitVisible(driver, By.id('loginScreen'));
}

/**
 * Inicia sesión con las credenciales válidas de Administrador.
 */
async function loginAsAdmin(driver) {
  await clearAndType(driver, By.id('loginUser'), 'admin');
  await clearAndType(driver, By.id('loginPass'), 'admin123');
  await driver.findElement(By.css('#loginForm button[type="submit"]')).click();
  await waitVisible(driver, By.id('appMain'));
}

/**
 * Cambia a una pestaña del módulo CRUD ('buscar', 'crear', 'editar', 'desactivar').
 */
async function switchTab(driver, tabName) {
  const tabBtn = await driver.findElement(By.css(`.tab[data-tab="${tabName}"]`));
  await tabBtn.click();
  await waitVisible(driver, By.id(`tab-${tabName}`));
  if (SLOW_MO_MS > 0) await driver.sleep(SLOW_MO_MS);
}

/**
 * Espera a que un elemento exista y sea visible en el DOM.
 */
async function waitVisible(driver, locator, timeout = 5000) {
  const el = await driver.wait(until.elementLocated(locator), timeout);
  await driver.wait(until.elementIsVisible(el), timeout);
  return el;
}

/**
 * Limpia un campo de texto y escribe un nuevo valor.
 */
async function clearAndType(driver, locator, text) {
  const el = await waitVisible(driver, locator);
  await el.clear();
  if (text !== '') {
    await el.sendKeys(text);
  }
  if (SLOW_MO_MS > 0) await driver.sleep(SLOW_MO_MS);
  return el;
}

/**
 * Toma una captura de pantalla automática, la guarda en reports/screenshots/
 * y la incrusta en el reporte HTML de Mochawesome.
 */
async function captureAndAttach(testContext, driver, filename) {
  if (!driver) return;
  if (SLOW_MO_MS > 0) await driver.sleep(SLOW_MO_MS);
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  const base64 = await driver.takeScreenshot();
  const safeName = filename.replace(/[^a-zA-Z0-9_-]/g, '_');
  const filePath = path.join(SCREENSHOTS_DIR, `${safeName}.png`);
  fs.writeFileSync(filePath, base64, 'base64');

  if (testContext) {
    addContext(testContext, {
      title: `Captura: ${safeName}`,
      value: `data:image/png;base64,${base64}`
    });
  }
}

module.exports = {
  startServer,
  createDriver,
  openAppClean,
  loginAsAdmin,
  switchTab,
  waitVisible,
  clearAndType,
  captureAndAttach
};
