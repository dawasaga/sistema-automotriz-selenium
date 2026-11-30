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

describe('HU-05: Desactivar y Reactivar Cliente (Delete)', function () {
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
  });

  afterEach(async function () {
    const title = this.currentTest ? this.currentTest.title : 'desactivar_test';
    await captureAndAttach(this, driver, `HU05_${title}`);
  });

  it('Camino feliz - Desactivar cliente activo y luego reactivarlo correctamente', async function () {
    await switchTab(driver, 'desactivar');
    await clearAndType(driver, By.id('deactSearchInput'), 'Carlos Mendoza');

    let clientItem = await waitVisible(driver, By.css('#deactSearchResults .client-item'));
    await clientItem.click();

    await waitVisible(driver, By.id('deactInfoActive'));
    await driver.findElement(By.id('btnConfirmDeactivate')).click();

    const toastWarn = await waitVisible(driver, By.css('.toast-warning'));
    assert.ok((await toastWarn.getText()).includes('desactivado'));

    // Verificar que ahora aparece como inactivo y se puede reactivar
    clientItem = await waitVisible(driver, By.css('#deactSearchResults .client-item'));
    await clientItem.click();
    await waitVisible(driver, By.id('deactInfoInactive'));
    await driver.findElement(By.id('btnReactivate')).click();

    const toastSuccess = await waitVisible(driver, By.css('.toast-success'));
    assert.ok((await toastSuccess.getText()).includes('reactivado'));
  });

  it('Prueba negativa - Bloquear creación de órdenes para cliente inactivo', async function () {
    await clearAndType(driver, By.id('searchInput'), 'Roberto Gómez');
    const inactiveItem = await waitVisible(driver, By.css('#searchResults .client-item'));
    await inactiveItem.click();

    await waitVisible(driver, By.id('clientDetail'));
    const badgeText = await driver.findElement(By.id('detailBadge')).getText();
    const btnOrder = await driver.findElement(By.id('btnDetailOrder'));

    assert.strictEqual(badgeText, 'Inactivo');
    assert.strictEqual(await btnOrder.isEnabled(), false);
  });

  it('Prueba de límites - Cancelar desactivación y validar límite de búsqueda (60 caracteres)', async function () {
    await switchTab(driver, 'desactivar');

    const longSearch = await clearAndType(driver, By.id('deactSearchInput'), 'Z'.repeat(70));
    assert.strictEqual((await longSearch.getAttribute('value')).length, 60);

    await clearAndType(driver, By.id('deactSearchInput'), 'Carlos Mendoza');
    const clientItem = await waitVisible(driver, By.css('#deactSearchResults .client-item'));
    await clientItem.click();

    await waitVisible(driver, By.id('deactInfoActive'));
    await driver.findElement(By.id('btnCancelDeactivate')).click();

    const panelDisplay = await driver.findElement(By.id('deactPanel')).getCssValue('display');
    assert.strictEqual(panelDisplay, 'none');

    const badgeText = await driver
      .findElement(By.css('#deactSearchResults .client-item .badge'))
      .getText();
    assert.strictEqual(badgeText, 'Activo');
  });
});
