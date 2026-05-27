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

    // ==========================================================================
    // 1. CADASTRO DO PROFESSOR
    // ==========================================================================
    
    // Aguarda e clica no botão "Cadastrar Professor" presente na Visão Geral (Dashboard)
    const btnNovoProf = await driver.wait(
      until.elementLocated(By.xpath('//button[contains(text(), "Cadastrar Professor")]')),
      5000
    );
    await driver.wait(until.elementIsVisible(btnNovoProf), 2000);
    await btnNovoProf.click();

    // Aguarda o modal de professor abrir e ganhar a classe 'active'
    const modalProf = await driver.findElement(By.id('modalProfessor'));
    await driver.wait(async () => (await modalProf.getAttribute('class')).includes('active'), 5000);

    const emailUnico = `barbara_${Date.now()}@instituicao.com`;

    // Preenche e envia o formulário
    await driver.findElement(By.id('nomeProf')).sendKeys('Barbara Liskov');
    await driver.findElement(By.id('emailProf')).sendKeys(emailUnico);
    await driver.findElement(By.css('#formProfessor button[type="submit"]')).click();

    // Captura e valida o Toast de sucesso na interface (substituindo o antigo switchTo().alert())
    const toastSucessoProf = await driver.wait(
      until.elementLocated(By.css('.toast.success')),
      5000
    );
    expect(await toastSucessoProf.getText()).toContain('Professor cadastrado!');

    await driver.wait(until.stalenessOf(toastSucessoProf), 5000);
    
    // Aguarda o modal fechar
    await driver.wait(async () => !(await modalProf.getAttribute('class')).includes('active'), 5000);

    // Valida se o professor aparece na tabela do Dashboard
    const tabelaDashProfessores = await driver.findElement(By.id('tableDashProfessores'));
    await driver.wait(until.elementTextContains(tabelaDashProfessores, 'Barbara Liskov'), 5000);


    // ==========================================================================
    // 2. CADASTRO DA SALA
    // ==========================================================================
    
    // Aguarda e clica no botão "Cadastrar Sala" no Dashboard
    const btnNovaSala = await driver.wait(
      until.elementLocated(By.xpath('//button[contains(text(), "Cadastrar Sala")]')),
      5000
    );
    await btnNovaSala.click();

    const modalSala = await driver.findElement(By.id('modalSala'));
    await driver.wait(async () => (await modalSala.getAttribute('class')).includes('active'), 5000);

    const nomeSalaUnico = `Laboratorio de Redes ${Date.now()}`;

    // Preenche e envia o formulário da sala
    await driver.findElement(By.id('nomeSala')).sendKeys(nomeSalaUnico);
    await driver.findElement(By.id('capSala')).sendKeys('40');
    await driver.findElement(By.css('#formSala button[type="submit"]')).click();

    // Captura e valida o Toast de sucesso da sala
    const toastSucessoSala = await driver.wait(
      until.elementLocated(By.css('.toast.success')),
      5000
    );
    expect(await toastSucessoSala.getText()).toContain('Sala cadastrada!');

    // Aguarda o modal fechar
    await driver.wait(async () => !(await modalSala.getAttribute('class')).includes('active'), 5000);

    // Valida se a sala aparece na tabela do Dashboard
    const tabelaDashSalas = await driver.findElement(By.id('tableDashSalas'));
    await driver.wait(until.elementTextContains(tabelaDashSalas, nomeSalaUnico), 5000);


    // ==========================================================================
    // 3. AGENDAMENTO DE EVENTO RETROATIVO (BLOQUEIO)
    // ==========================================================================
    
    // Aguarda e clica no botão "Agendar Evento" no Dashboard
    const btnNovoEvento = await driver.wait(
      until.elementLocated(By.xpath('//button[contains(text(), "Agendar Evento")]')),
      5000
    );
    await btnNovoEvento.click();

    const modalEvento = await driver.findElement(By.id('modalEvento'));
    await driver.wait(async () => (await modalEvento.getAttribute('class')).includes('active'), 5000);

    await driver.findElement(By.id('titEvento')).sendKeys('Workshop de Refatoracao');

    // Insere a data passada no campo datetime-local via JavaScript script
    const inputData = await driver.findElement(By.id('dataEvento'));
    await driver.executeScript("arguments[0].value = '2020-01-01T09:00';", inputData);

    // Aguarda carregar as options populadas via API nos selects antes de selecionar
    const selectProf = await driver.findElement(By.id('selectProf'));
    await driver.wait(async () => (await selectProf.findElements(By.tagName('option'))).length > 1, 5000);
    await selectProf.findElement(By.xpath('//select[@id="selectProf"]/option[2]')).click();

    const selectSala = await driver.findElement(By.id('selectSala'));
    await driver.wait(async () => (await selectSala.findElements(By.tagName('option'))).length > 1, 5000);
    await selectSala.findElement(By.xpath('//select[@id="selectSala"]/option[2]')).click();

    // Envia o formulário esperando o erro do backend
    await driver.findElement(By.css('#formEvento button[type="submit"]')).click();

    // Captura e valida o Toast de erro disparado pela API de eventos
    const toastErro = await driver.wait(
      until.elementLocated(By.css('.toast.error')),
      5000
    );
    expect(await toastErro.getText()).toContain('Não é possível agendar eventos em datas passadas.');

  }, 35000);
});