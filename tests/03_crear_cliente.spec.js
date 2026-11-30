const assert = require('assert');
const { By } = require('selenium-webdriver');
const {
  startServer,
  createDriver,
  openAppClean,
  loginAsAdmin,
  switchTab,
  waitVisible,
  clearAndType,
  captureAndAttach
} = require('./helpers/testSetup');

describe('HU-03: Registrar Nuevo Cliente (Create)', function () {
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
    await loginAsAdmin(driver);
    await switchTab(driver, 'crear');
  });

  afterEach(async function () {
    const title = this.currentTest ? this.currentTest.title : 'crear_test';
    await captureAndAttach(this, driver, `HU03_${title}`);
  });

  it('Camino feliz - Registrar cliente nuevo con datos válidos', async function () {
    await clearAndType(driver, By.id('createDoc'), '20.111.222-3');
    await clearAndType(driver, By.id('createName'), 'Ana Torres');
    await clearAndType(driver, By.id('createPhone'), '+56 9 1234 5678');
    await clearAndType(driver, By.id('createEmail'), 'ana.torres@correo.com');
    await clearAndType(driver, By.id('createAddress'), 'Av. Italia 500, Santiago');

    await driver.findElement(By.css('#formCreate button[type="submit"]')).click();

    const successCard = await waitVisible(driver, By.id('createSuccess'));
    const successName = await driver.findElement(By.id('createSuccessName')).getText();

    assert.strictEqual(await successCard.isDisplayed(), true);
    assert.ok(successName.includes('Ana Torres'));
  });

  it('Prueba negativa - Impedir registro con documento de identidad duplicado', async function () {
    await clearAndType(driver, By.id('createDoc'), '15.420.318-K');

    const docError = await waitVisible(driver, By.id('createDocError'));
    assert.ok((await docError.getText()).includes('ya está registrado'));

    await clearAndType(driver, By.id('createName'), 'Duplicado Prueba');
    await clearAndType(driver, By.id('createPhone'), '+56 9 9999 8888');
    await driver.findElement(By.css('#formCreate button[type="submit"]')).click();

    const toastError = await waitVisible(driver, By.css('.toast-error'));
    assert.ok((await toastError.getText()).includes('ya está registrado'));

    const successDisplay = await driver.findElement(By.id('createSuccess')).getCssValue('display');
    assert.strictEqual(successDisplay, 'none');
  });

  it('Prueba de límites - Validar longitudes máximas exactas en formulario de creación', async function () {
    const docEl = await clearAndType(driver, By.id('createDoc'), 'D'.repeat(25));
    const nameEl = await clearAndType(driver, By.id('createName'), 'N'.repeat(65));
    const phoneEl = await clearAndType(driver, By.id('createPhone'), '9'.repeat(25));
    const addrEl = await clearAndType(driver, By.id('createAddress'), 'A'.repeat(110));

    assert.strictEqual((await docEl.getAttribute('value')).length, 20);
    assert.strictEqual((await nameEl.getAttribute('value')).length, 60);
    assert.strictEqual((await phoneEl.getAttribute('value')).length, 20);
    assert.strictEqual((await addrEl.getAttribute('value')).length, 100);

    await driver.findElement(By.css('#formCreate button[type="submit"]')).click();

    const successCard = await waitVisible(driver, By.id('createSuccess'));
    assert.strictEqual(await successCard.isDisplayed(), true);
  });
});
