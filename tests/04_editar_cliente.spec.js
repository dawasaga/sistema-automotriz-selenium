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

describe('HU-04: Editar Cliente Existente (Update)', function () {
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
    await switchTab(driver, 'editar');
  });

  afterEach(async function () {
    const title = this.currentTest ? this.currentTest.title : 'editar_test';
    await captureAndAttach(this, driver, `HU04_${title}`);
  });

  it('Camino feliz - Modificar teléfono y dirección de un cliente y verificar persistencia', async function () {
    const firstClient = await waitVisible(driver, By.css('#editSearchResults .client-item'));
    await firstClient.click();

    await waitVisible(driver, By.id('editFormCard'));
    await clearAndType(driver, By.id('editPhone'), '+56 9 0000 1111');
    await clearAndType(driver, By.id('editAddress'), 'Nueva Dirección 999, Providencia');

    await driver.findElement(By.css('#formEdit button[type="submit"]')).click();

    const toastSuccess = await waitVisible(driver, By.css('.toast-success'));
    assert.ok((await toastSuccess.getText()).includes('actualizados correctamente'));

    await switchTab(driver, 'buscar');
    const searchItem = await waitVisible(driver, By.css('#searchResults .client-item'));
    await searchItem.click();
    await waitVisible(driver, By.id('clientDetail'));

    assert.strictEqual(await driver.findElement(By.id('detailPhone')).getText(), '+56 9 0000 1111');
    assert.strictEqual(
      await driver.findElement(By.id('detailAddress')).getText(),
      'Nueva Dirección 999, Providencia'
    );
  });

  it('Prueba negativa - Impedir edición de documento y rechazar nombre obligatorio vacío', async function () {
    const firstClient = await waitVisible(driver, By.css('#editSearchResults .client-item'));
    await firstClient.click();

    await waitVisible(driver, By.id('editFormCard'));
    const editDoc = await driver.findElement(By.id('editDoc'));
    assert.strictEqual(await editDoc.isEnabled(), false);

    await clearAndType(driver, By.id('editName'), '');
    await driver.findElement(By.css('#formEdit button[type="submit"]')).click();

    const isFormValid = await driver.executeScript(
      'return document.getElementById("formEdit").checkValidity();'
    );
    assert.strictEqual(isFormValid, false);
  });

  it('Prueba de límites - Actualizar campos con longitud máxima exacta (60 nombre / 100 dirección)', async function () {
    const firstClient = await waitVisible(driver, By.css('#editSearchResults .client-item'));
    await firstClient.click();

    await waitVisible(driver, By.id('editFormCard'));
    const nameEl = await clearAndType(driver, By.id('editName'), 'E'.repeat(65));
    const addrEl = await clearAndType(driver, By.id('editAddress'), 'D'.repeat(110));

    assert.strictEqual((await nameEl.getAttribute('value')).length, 60);
    assert.strictEqual((await addrEl.getAttribute('value')).length, 100);

    await driver.findElement(By.css('#formEdit button[type="submit"]')).click();
    const toastSuccess = await waitVisible(driver, By.css('.toast-success'));
    assert.ok((await toastSuccess.getText()).includes('actualizados correctamente'));
  });
});
