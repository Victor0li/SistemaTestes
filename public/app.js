let localProfessores = [];
let localSalas = [];
let localEventos = [];

let professorEditando = null;
let salaEditando = null;
let eventoEditando = null;

let confirmCallback = null;

/* ==========================================================================
   NAVEGAÇÃO (SPA Logic)
   ========================================================================== */
function switchView(viewId, element = null) {
    if (element) {
        document.querySelectorAll('#mainNav a').forEach(a => a.classList.remove('active'));
        element.classList.add('active');
    }
    document.querySelectorAll('.page-view').forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(`view-${viewId}`).classList.add('active');
}

/* ==========================================================================
   SISTEMA DE BUSCA (Filtros dinâmicos)
   ========================================================================== */
document.getElementById('searchProf').addEventListener('input', (e) => {
    const termo = e.target.value.toLowerCase();
    const filtrados = localProfessores.filter(p => 
        p.nome.toLowerCase().includes(termo) || 
        p.email.toLowerCase().includes(termo)
    );
    renderProfessores(filtrados, "tableViewProfessores");
});

document.getElementById('searchSala').addEventListener('input', (e) => {
    const termo = e.target.value.toLowerCase();
    const filtrados = localSalas.filter(s => 
        s.nome.toLowerCase().includes(termo)
    );
    renderSalas(filtrados, "tableViewSalas");
});

document.getElementById('searchEvento').addEventListener('input', (e) => {
    const termo = e.target.value.toLowerCase();
    const filtrados = localEventos.filter(ev => {
        const prof = localProfessores.find(p => p.id === ev.professorId)?.nome || "";
        const sala = localSalas.find(s => s.id === ev.salaId)?.nome || "";
        return ev.titulo.toLowerCase().includes(termo) || 
               prof.toLowerCase().includes(termo) || 
               sala.toLowerCase().includes(termo);
    });
    renderEventos(filtrados, "tableViewEventos");
});

function reapplyFilters() {
    // Re-dispara o evento de input para atualizar as listas caso o usuário tenha algo digitado após um refresh
    document.getElementById('searchProf').dispatchEvent(new Event('input'));
    document.getElementById('searchSala').dispatchEvent(new Event('input'));
    document.getElementById('searchEvento').dispatchEvent(new Event('input'));
}

/* ==========================================================================
   SISTEMA DE TOAST E MODAL DE CONFIRMAÇÃO
   ========================================================================== */
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerText = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('fade-out');
        toast.addEventListener('animationend', () => toast.remove());
    }, 4000);
}

function openConfirmModal(title, message, callback) {
    document.getElementById('confirmTitle').innerText = title;
    document.getElementById('confirmMessage').innerText = message;
    confirmCallback = callback;
    document.getElementById('modalConfirm').classList.add('active');
}

function closeConfirmModal() {
    document.getElementById('modalConfirm').classList.remove('active');
    confirmCallback = null;
}

document.getElementById('btnConfirmAction').addEventListener('click', () => {
    if (confirmCallback) confirmCallback();
    closeConfirmModal();
});

/* ==========================================================================
   MODAIS DE FORMULÁRIO E VALIDAÇÃO
   ========================================================================== */
function openModal(id) {
    document.getElementById(id).classList.add("active");
    if (id === "modalEvento") renderDropdowns();
}

function closeModal(id) {
    document.getElementById(id).classList.remove("active");
    const formMap = { 'modalProfessor': 'formProfessor', 'modalSala': 'formSala', 'modalEvento': 'formEvento' };
    const formId = formMap[id];
    
    if (formId) {
        document.getElementById(formId).reset();
        document.getElementById(formId).querySelectorAll('input, select').forEach(input => limparErro(input.id));
    }
    if(id === "modalProfessor") professorEditando = null;
    if(id === "modalSala") salaEditando = null;
    if(id === "modalEvento") eventoEditando = null;
}

function closeModalOnOverlay(e, id) {
    if (e.target.id === id) closeModal(id);
}

function mostrarErro(inputId, mensagem) {
    limparErro(inputId);
    const input = document.getElementById(inputId);
    if (!input) return;
    input.classList.add("input-error");
    const erro = document.createElement("span");
    erro.className = "field-error";
    erro.id = `${inputId}-erro`;
    erro.innerText = mensagem;
    input.insertAdjacentElement("afterend", erro);
}

function limparErro(inputId) {
    const input = document.getElementById(inputId);
    if (input) input.classList.remove("input-error");
    const erro = document.getElementById(`${inputId}-erro`);
    if (erro) erro.remove();
}

/* ==========================================================================
   DASHBOARD & RENDERIZAÇÃO Dinâmica (Reutilizável para Views e Dash)
   ========================================================================== */
async function refreshDashboard() {
    try {
        const [professores, salas, eventos] = await Promise.all([
            fetch("/api/professores").then(r => r.json()).catch(() => []),
            fetch("/api/salas").then(r => r.json()).catch(() => []),
            fetch("/api/eventos").then(r => r.json()).catch(() => [])
        ]);

        localProfessores = professores || [];
        localSalas = salas || [];
        localEventos = eventos || [];

        // Atualiza KPIs
        document.getElementById("kpiProfessores").innerText = localProfessores.length;
        document.getElementById("kpiSalas").innerText = localSalas.length;
        document.getElementById("kpiEventos").innerText = localEventos.length;

        // Renderiza no Dashboard (Apenas uma amostra - 3 itens)
        renderProfessores(localProfessores.slice(0, 3), "tableDashProfessores");
        renderSalas(localSalas.slice(0, 3), "tableDashSalas");
        renderEventos(localEventos.slice(0, 3), "tableDashEventos");

        // Renderiza nas Views completas e reaplica filtros de busca caso existam
        reapplyFilters();
        
    } catch (error) {
        showToast("Erro ao comunicar com o servidor", "error");
    }
}

function renderProfessores(lista, tableId) {
    const table = document.getElementById(tableId);
    table.innerHTML = lista.length
        ? lista.map(p => `
        <tr>
            <td data-label="Nome"><strong>${p.nome}</strong></td>
            <td data-label="E-mail">${p.email}</td>
            <td data-label="" class="actions-cell">
                <div class="actions">
                    <button class="btn-edit" onclick="editarProfessor('${p.id}')">Editar</button>
                    <button class="btn-delete" onclick="excluirProfessor('${p.id}')">Excluir</button>
                </div>
            </td>
        </tr>
    `).join("")
        : `<tr><td colspan="3" class="text-center">Nenhum professor encontrado.</td></tr>`;
}

function renderSalas(lista, tableId) {
    const table = document.getElementById(tableId);
    table.innerHTML = lista.length
        ? lista.map(s => `
        <tr>
            <td data-label="Identificação"><strong>${s.nome}</strong></td>
            <td data-label="Capacidade">${s.capacidade} lugares</td>
            <td data-label="" class="actions-cell">
                <div class="actions">
                    <button class="btn-edit" onclick="editarSala('${s.id}')">Editar</button>
                    <button class="btn-delete" onclick="excluirSala('${s.id}')">Excluir</button>
                </div>
            </td>
        </tr>
    `).join("")
        : `<tr><td colspan="3" class="text-center">Nenhuma sala encontrada.</td></tr>`;
}

function renderEventos(lista, tableId) {
    const table = document.getElementById(tableId);
    table.innerHTML = lista.length
        ? lista.map(ev => {
            const professor = localProfessores.find(p => p.id === ev.professorId)?.nome || "-";
            const sala = localSalas.find(s => s.id === ev.salaId)?.nome || "-";
            return `
            <tr>
                <td data-label="Título"><strong>${ev.titulo}</strong></td>
                <td data-label="Data e Horário">${new Date(ev.dataHora).toLocaleString("pt-BR", { dateStyle: 'short', timeStyle: 'short' })}</td>
                <td data-label="Sala">${sala}</td>
                <td data-label="Professor">${professor}</td>
                <td data-label="" class="actions-cell">
                    <div class="actions">
                        <button class="btn-edit" onclick="editarEvento('${ev.id}')">Editar</button>
                        <button class="btn-delete" onclick="excluirEvento('${ev.id}')">Excluir</button>
                    </div>
                </td>
            </tr>
            `;
        }).join("")
        : `<tr><td colspan="5" class="text-center">Nenhum evento encontrado.</td></tr>`;
}

function renderDropdowns() {
    document.getElementById("selectProf").innerHTML = 
        `<option value="" disabled selected>Selecione um professor...</option>` +
        localProfessores.map(p => `<option value="${p.id}">${p.nome}</option>`).join("");

    document.getElementById("selectSala").innerHTML = 
        `<option value="" disabled selected>Selecione uma sala...</option>` +
        localSalas.map(s => `<option value="${s.id}">${s.nome} (${s.capacidade} lugares)</option>`).join("");
}

/* ==========================================================================
   CRUD Ações
   ========================================================================== */
function excluirProfessor(id) {
    openConfirmModal("Excluir Professor", "Isso apagará o registro permanentemente. Continuar?", async () => {
        try {
            await fetch(`/api/professores/${id}`, { method: "DELETE" });
            showToast("Professor excluído com sucesso!");
            refreshDashboard();
        } catch { showToast("Erro ao excluir professor.", "error"); }
    });
}

function excluirSala(id) {
    openConfirmModal("Excluir Sala", "A sala será removida do sistema. Continuar?", async () => {
        try {
            await fetch(`/api/salas/${id}`, { method: "DELETE" });
            showToast("Sala excluída com sucesso!");
            refreshDashboard();
        } catch { showToast("Erro ao excluir sala.", "error"); }
    });
}

function excluirEvento(id) {
    openConfirmModal("Cancelar Evento", "O evento agendado será cancelado e excluído. Continuar?", async () => {
        try {
            await fetch(`/api/eventos/${id}`, { method: "DELETE" });
            showToast("Evento excluído com sucesso!");
            refreshDashboard();
        } catch { showToast("Erro ao excluir evento.", "error"); }
    });
}

function editarProfessor(id) {
    const professor = localProfessores.find(p => p.id === id);
    if(!professor) return;
    professorEditando = id;
    document.getElementById("nomeProf").value = professor.nome;
    document.getElementById("emailProf").value = professor.email;
    limparErro("nomeProf"); limparErro("emailProf");
    openModal("modalProfessor");
}

function editarSala(id) {
    const sala = localSalas.find(s => s.id === id);
    if(!sala) return;
    salaEditando = id;
    document.getElementById("nomeSala").value = sala.nome;
    document.getElementById("capSala").value = sala.capacidade;
    openModal("modalSala");
}

function editarEvento(id) {
    eventoEditando = id;
    fetch("/api/eventos").then(r => r.json()).then(lista => {
        const evento = lista.find(e => e.id === id);
        if(!evento) return;
        renderDropdowns();
        document.getElementById("titEvento").value = evento.titulo;
        document.getElementById("dataEvento").value = evento.dataHora.slice(0, 16);
        document.getElementById("selectProf").value = evento.professorId;
        document.getElementById("selectSala").value = evento.salaId;
        openModal("modalEvento");
    }).catch(() => showToast("Erro ao buscar dados do evento", "error"));
}

/* ==========================================================================
   ENVIO DOS FORMULÁRIOS
   ========================================================================== */
document.getElementById("formProfessor").onsubmit = async (e) => {
    e.preventDefault();
    const nome = document.getElementById("nomeProf").value.trim();
    const email = document.getElementById("emailProf").value.trim();
    
    if (nome.length < 3) { mostrarErro("nomeProf", "Mínimo de 3 caracteres"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { mostrarErro("emailProf", "E-mail inválido"); return; }

    const payload = { nome, email };
    const metodo = professorEditando ? "PUT" : "POST";
    const url = professorEditando ? `/api/professores/${professorEditando}` : "/api/professores";

    try {
        const res = await fetch(url, {
            method: metodo, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.erro) { showToast(data.erro, "error"); return; }
        showToast(professorEditando ? "Professor atualizado!" : "Professor cadastrado!");
        closeModal("modalProfessor"); refreshDashboard();
    } catch { showToast("Erro na requisição", "error"); }
};

document.getElementById("formSala").onsubmit = async (e) => {
    e.preventDefault();
    const payload = {
        nome: document.getElementById("nomeSala").value,
        capacidade: document.getElementById("capSala").value
    };
    const metodo = salaEditando ? "PUT" : "POST";
    const url = salaEditando ? `/api/salas/${salaEditando}` : "/api/salas";

    try {
        const res = await fetch(url, {
            method: metodo, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.erro) { showToast(data.erro, "error"); return; }
        showToast(salaEditando ? "Sala atualizada!" : "Sala cadastrada!");
        closeModal("modalSala"); refreshDashboard();
    } catch { showToast("Erro na requisição", "error"); }
};

document.getElementById("formEvento").onsubmit = async (e) => {
    e.preventDefault();
    const payload = {
        titulo: document.getElementById("titEvento").value,
        dataHora: document.getElementById("dataEvento").value,
        professorId: document.getElementById("selectProf").value,
        salaId: document.getElementById("selectSala").value
    };
    const metodo = eventoEditando ? "PUT" : "POST";
    const url = eventoEditando ? `/api/eventos/${eventoEditando}` : "/api/eventos";

    try {
        const res = await fetch(url, {
            method: metodo, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.erro) { showToast(data.erro, "error"); return; }
        showToast(eventoEditando ? "Evento atualizado!" : "Evento agendado!");
        closeModal("modalEvento"); refreshDashboard();
    } catch { showToast("Erro na requisição", "error"); }
};

window.onload = refreshDashboard;