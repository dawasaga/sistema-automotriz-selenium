const assert = require('assert');
const { By } = require('selenium-webdriver');
const {
  startServer,
  createDriver,
  openAppClean,
  loginAsAdmin,
  waitVisible,
  clearAndType,
  captureAndAttach
} = require('./helpers/testSetup');

describe('HU-02: Buscar y Consultar Cliente (Read)', function () {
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
    const title = this.currentTest ? this.currentTest.title : 'buscar_test';
    await captureAndAttach(this, driver, `HU02_${title}`);
  });

  it('Camino feliz - Buscar cliente existente y ver su detalle completo', async function () {
    await clearAndType(driver, By.id('searchInput'), 'Carlos Mendoza');

    const item = await waitVisible(driver, By.css('#searchResults .client-item'));
    await item.click();

    await waitVisible(driver, By.id('clientDetail'));
    const detailName = await driver.findElement(By.id('detailName')).getText();
    const detailDoc = await driver.findElement(By.id('detailDoc')).getText();

    assert.strictEqual(detailName, 'Carlos Mendoza Silva');
    assert.strictEqual(detailDoc, '15.420.318-K');
  });

  it('Prueba negativa - Mostrar estado vacío al buscar cliente inexistente', async function () {
    await clearAndType(driver, By.id('searchInput'), 'ClienteInexistenteXYZ999');

    const emptyState = await waitVisible(driver, By.id('searchEmpty'));
    const emptyText = await emptyState.getText();
    assert.ok(emptyText.includes('No se encontraron clientes'));

    const items = await driver.findElements(By.css('#searchResults .client-item'));
    assert.strictEqual(items.length, 0);
  });

  it('Prueba de límites - Búsqueda respeta el límite máximo de 60 caracteres', async function () {
    const longQuery = 'X'.repeat(70);
    const searchInput = await clearAndType(driver, By.id('searchInput'), longQuery);

    const actualValue = await searchInput.getAttribute('value');
    assert.strictEqual(actualValue.length, 60);

    const emptyState = await waitVisible(driver, By.id('searchEmpty'));
    assert.strictEqual(await emptyState.isDisplayed(), true);
  });
});
