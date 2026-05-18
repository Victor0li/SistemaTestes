import { Builder, WebDriver, By, until } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';

describe('Testes de Interface (E2E) - Fluxo de Jornada Completa', () => {
  let driver: WebDriver;

  beforeAll(async () => {
    const options = new chrome.Options();
    options.addArguments('--no-sandbox');
    options.addArguments('--disable-dev-shm-usage');
    options.addArguments('--start-maximized');

    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();
  });

  afterAll(async () => {
    await driver.quit();
  });

  test('Deve executar a jornada acadêmica: Cadastrar Professor, Sala e Bloquear Evento Retroativo', async () => {
    await driver.get('http://localhost:3000');

    // Cadastro do professor
    const btnNovoProf = await driver.findElement(By.xpath('//button[contains(text(), "Novo Professor")]'));
    await btnNovoProf.click();

    const modalProf = await driver.findElement(By.id('modalProfessor'));
    await driver.wait(async () => (await modalProf.getAttribute('class')).includes('active'), 5000);

    // Usa um e-mail único para evitar conflito com cadastros anteriores
    const emailUnico = `barbara_${Date.now()}@instituicao.com`;

    await driver.findElement(By.id('nomeProf')).sendKeys('Barbara Liskov');
    await driver.findElement(By.id('emailProf')).sendKeys(emailUnico);
    await driver.findElement(By.css('#formProfessor button[type="submit"]')).click();

    try {
      await driver.wait(until.alertIsPresent(), 1500);
      const alertSucesso = await driver.switchTo().alert();
      await alertSucesso.accept();
    } catch (e) {
      // nenhum alerta apareceu, segue o fluxo
    }

    await driver.wait(async () => !(await modalProf.getAttribute('class')).includes('active'), 5000);

    const tabelaProfessores = await driver.findElement(By.id('tableProfessores'));
    await driver.wait(until.elementTextContains(tabelaProfessores, 'Barbara Liskov'), 5000);

    // Cadastro da sala
    const btnNovaSala = await driver.findElement(By.xpath('//button[contains(text(), "Nova Sala")]'));
    await btnNovaSala.click();

    const modalSala = await driver.findElement(By.id('modalSala'));
    await driver.wait(async () => (await modalSala.getAttribute('class')).includes('active'), 5000);

    const nomeSalaUnico = `Laboratorio de Redes ${Date.now()}`;

    await driver.findElement(By.id('nomeSala')).sendKeys(nomeSalaUnico);
    await driver.findElement(By.id('capSala')).sendKeys('40');
    await driver.findElement(By.css('#formSala button[type="submit"]')).click();

    try {
      await driver.wait(until.alertIsPresent(), 1500);
      const alertSucessoSala = await driver.switchTo().alert();
      await alertSucessoSala.accept();
    } catch (e) {
      // segue o fluxo normal sem alerta
    }

    await driver.wait(async () => !(await modalSala.getAttribute('class')).includes('active'), 5000);

    const tabelaSalas = await driver.findElement(By.id('tableSalas'));
    await driver.wait(until.elementTextContains(tabelaSalas, nomeSalaUnico), 5000);

    // Agendamento de evento em data passada
    const btnNovoEvento = await driver.findElement(By.xpath('//button[contains(text(), "Agendar Aula / Evento")]'));
    await btnNovoEvento.click();

    const modalEvento = await driver.findElement(By.id('modalEvento'));
    await driver.wait(async () => (await modalEvento.getAttribute('class')).includes('active'), 5000);

    await driver.findElement(By.id('titEvento')).sendKeys('Workshop de Refatoracao');

    const inputData = await driver.findElement(By.id('dataEvento'));
    await driver.executeScript("arguments[0].value = '2020-01-01T09:00';", inputData);

    const selectProf = await driver.findElement(By.id('selectProf'));
    await driver.wait(async () => (await selectProf.findElements(By.tagName('option'))).length > 1, 5000);
    await selectProf.findElement(By.xpath('//select[@id="selectProf"]/option[2]')).click();

    const selectSala = await driver.findElement(By.id('selectSala'));
    await driver.wait(async () => (await selectSala.findElements(By.tagName('option'))).length > 1, 5000);
    await selectSala.findElement(By.xpath('//select[@id="selectSala"]/option[2]')).click();

    await driver.findElement(By.css('#formEvento button[type="submit"]')).click();

    await driver.wait(until.alertIsPresent(), 5000);
    const alertErro = await driver.switchTo().alert();
    expect(await alertErro.getText()).toContain('Não é possível agendar eventos em datas passadas.');
    await alertErro.accept();

  }, 35000);
});