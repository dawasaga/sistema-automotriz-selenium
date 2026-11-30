const assert = require('assert');
const { By } = require('selenium-webdriver');
const {
  startServer,
  createDriver,
  openAppClean,
  waitVisible,
  clearAndType,
  captureAndAttach
} = require('./helpers/testSetup');

describe('HU-01: Inicio de Sesión (Login)', function () {
  let driver;
  let baseUrl;

  before(async function () {
    baseUrl = await startServer();
    driver = await createDriver();
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  beforeEach(async function () {
    await openAppClean(driver, baseUrl);
  });

  afterEach(async function () {
    const title = this.currentTest ? this.currentTest.title : 'login_test';
    await captureAndAttach(this, driver, `HU01_${title}`);
  });

  it('Camino feliz - Iniciar sesión con credenciales válidas de Administrador', async function () {
    await clearAndType(driver, By.id('loginUser'), 'admin');
    await clearAndType(driver, By.id('loginPass'), 'admin123');
    await driver.findElement(By.css('#loginForm button[type="submit"]')).click();

    const appMain = await waitVisible(driver, By.id('appMain'));
    const appHeader = await waitVisible(driver, By.id('appHeader'));

    assert.strictEqual(await appMain.isDisplayed(), true);
    assert.strictEqual(await appHeader.isDisplayed(), true);

    const loginDisplay = await driver.findElement(By.id('loginScreen')).getCssValue('display');
    assert.strictEqual(loginDisplay, 'none');
  });

  it('Prueba negativa - Rechazar inicio de sesión con contraseña incorrecta', async function () {
    await clearAndType(driver, By.id('loginUser'), 'admin');
    await clearAndType(driver, By.id('loginPass'), 'clave_incorrecta');
    await driver.findElement(By.css('#loginForm button[type="submit"]')).click();

    const errorEl = await waitVisible(driver, By.id('loginError'));
    const errorText = await errorEl.getText();
    assert.ok(errorText.includes('Usuario o contraseña incorrectos'));

    const loginScreen = await driver.findElement(By.id('loginScreen'));
    assert.strictEqual(await loginScreen.isDisplayed(), true);
  });

  it('Prueba de límites - Respetar longitud máxima de usuario (30) y contraseña (50)', async function () {
    const longUser = 'u'.repeat(35);
    const longPass = 'p'.repeat(55);

    const userInput = await clearAndType(driver, By.id('loginUser'), longUser);
    const passInput = await clearAndType(driver, By.id('loginPass'), longPass);

    assert.strictEqual((await userInput.getAttribute('value')).length, 30);
    assert.strictEqual((await passInput.getAttribute('value')).length, 50);

    await driver.findElement(By.css('#loginForm button[type="submit"]')).click();
    const errorEl = await waitVisible(driver, By.id('loginError'));
    assert.strictEqual(await errorEl.isDisplayed(), true);
  });
});
