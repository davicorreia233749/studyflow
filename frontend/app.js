const API_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:8080"
  : "https://studyflow-4z8e.onrender.com";

let token = localStorage.getItem("sf_token") || "";
let userName = localStorage.getItem("sf_user") || "";
let materias = [];
let tarefas = [];
let selectedMateriaId = "TODAS";

const $ = (id) => document.getElementById(id);

function getCorMateria(m) {
  const candidata = m?.cor || m?.descricao || "";
  return /^#[0-9A-Fa-f]{6}$/.test(candidata) ? candidata : "#e16b8c";
}

function getHojeISO() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function configurarDataMinima() {
  const inputPrazo = $("tarefa-prazo");
  if (inputPrazo) inputPrazo.min = getHojeISO();
}

function showToast(msg, isError = false) {
  const el = $("toast");
  el.textContent = msg;
  el.className = isError ? "toast error" : "toast";
  setTimeout(() => el.classList.add("hidden"), 3500);
}

async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (res.status === 401 && token) {
    logout();
    throw new Error("Sessão expirada. Faça login novamente.");
  }
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || data.erro || `Erro (${res.status}) na requisição`);
  return data;
}

// Paleta rápida de cores ao criar matéria
document.querySelectorAll("#color-swatches .swatch").forEach((btn) => {
  btn.onclick = () => {
    const cor = btn.dataset.color;
    $("materia-cor").value = cor;
    document.querySelectorAll("#color-swatches .swatch").forEach((s) => s.classList.remove("active"));
    btn.classList.add("active");
  };
});

$("materia-cor").oninput = (e) => {
  const cor = e.target.value.toLowerCase();
  document.querySelectorAll("#color-swatches .swatch").forEach((s) => {
    s.classList.toggle("active", s.dataset.color.toLowerCase() === cor);
  });
};

// Toggle campo de anotação no formulário principal
$("toggle-nota-btn").onclick = () => {
  const drawer = $("nota-drawer");
  const btn = $("toggle-nota-btn");
  const aberto = !drawer.classList.contains("hidden");
  if (aberto) {
    drawer.classList.add("hidden");
    btn.classList.remove("active");
    btn.textContent = "+ Nota";
  } else {
    drawer.classList.remove("hidden");
    btn.classList.add("active");
    btn.textContent = "− Nota";
    $("tarefa-descricao").focus();
  }
};

// Tabs Auth
$("tab-login").onclick = () => {
  $("tab-login").classList.add("active");
  $("tab-register").classList.remove("active");
  $("login-form").classList.remove("hidden");
  $("register-form").classList.add("hidden");
};

$("tab-register").onclick = () => {
  $("tab-register").classList.add("active");
  $("tab-login").classList.remove("active");
  $("register-form").classList.remove("hidden");
  $("login-form").classList.add("hidden");
};

// Login
$("login-form").onsubmit = async (e) => {
  e.preventDefault();
  try {
    const data = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: $("login-email").value.trim(),
        senha: $("login-password").value
      })
    });
    saveSession(data);
  } catch (err) {
    showToast(err.message, true);
  }
};

// Cadastro
$("register-form").onsubmit = async (e) => {
  e.preventDefault();
  try {
    const data = await api("/api/auth/registro", {
      method: "POST",
      body: JSON.stringify({
        nome: $("reg-nome").value.trim(),
        email: $("reg-email").value.trim(),
        senha: $("reg-password").value
      })
    });
    saveSession(data);
  } catch (err) {
    showToast(err.message, true);
  }
};

function saveSession(data) {
  token = data.token;
  userName = data.nome || "Estudante";
  localStorage.setItem("sf_token", token);
  localStorage.setItem("sf_user", userName);
  initApp();
}

function logout() {
  token = "";
  localStorage.removeItem("sf_token");
  localStorage.removeItem("sf_user");
  $("app-view").classList.add("hidden");
  $("auth-view").classList.remove("hidden");
}

$("logout-btn").onclick = logout;

async function initApp() {
  $("auth-view").classList.add("hidden");
  $("app-view").classList.remove("hidden");
  $("user-greeting").textContent = `Olá, ${userName} ✿`;
  configurarDataMinima();
  await loadData();
}

async function loadData() {
  try {
    [materias, tarefas] = await Promise.all([
      api("/api/materias"),
      api("/api/tarefas")
    ]);
    renderMaterias();
    renderTarefas();
    updateStats();
  } catch (err) {
    showToast(err.message, true);
  }
}

function updateStats() {
  const total = tarefas.length;
  const concluidas = tarefas.filter((t) => t.status === "CONCLUIDA").length;
  const pct = total === 0 ? 0 : Math.round((concluidas / total) * 100);

  $("stat-materias").textContent = materias.length;
  $("stat-total").textContent = total;
  $("stat-concluidas").textContent = concluidas;
  $("stat-percent").textContent = `${pct}%`;
  $("progress-fill").style.width = `${pct}%`;
}

function renderMaterias() {
  const list = $("materias-list");
  const select = $("tarefa-materia");

  list.innerHTML = `
    <li class="materia-item ${selectedMateriaId === "TODAS" ? "active" : ""}" data-id="TODAS">
      <div class="materia-info"><span class="color-badge" style="background:#e16b8c"></span>Todas as matérias</div>
    </li>
  `;

  select.innerHTML = `<option value="">Matéria...</option>`;

  materias.forEach((m) => {
    const cor = getCorMateria(m);
    const isSelected = String(selectedMateriaId) === String(m.id);
    const li = document.createElement("li");
    li.className = `materia-item ${isSelected ? "active" : ""}`;
    if (isSelected) {
      li.style.background = `${cor}18`;
      li.style.borderColor = `${cor}55`;
      li.style.color = cor;
    }

    li.innerHTML = `
      <div class="materia-info">
        <label class="color-picker-inline" title="Clique na bolinha para trocar a cor">
          <span class="color-badge" style="background:${cor}"></span>
          <input type="color" value="${cor}" />
        </label>
        <span>${m.nome}</span>
      </div>
      <button class="icon-del" title="Excluir matéria" data-del="${m.id}">✕</button>
    `;

    const colorInput = li.querySelector('input[type="color"]');
    colorInput.onclick = (e) => e.stopPropagation();
    colorInput.onchange = async (e) => {
      e.stopPropagation();
      const novaCor = e.target.value;
      try {
        await api(`/api/materias/${m.id}`, {
          method: "PUT",
          body: JSON.stringify({ nome: m.nome, descricao: novaCor })
        });
        showToast(`Cor de ${m.nome} atualizada!`);
        await loadData();
      } catch (err) {
        showToast(err.message, true);
      }
    };

    li.onclick = (e) => {
      if (e.target.dataset.del || e.target.closest(".color-picker-inline")) return;
      selectedMateriaId = m.id;
      $("tarefas-titulo").textContent = `Tarefas — ${m.nome}`;
      renderMaterias();
      renderTarefas();
    };

    li.querySelector("[data-del]").onclick = async (e) => {
      e.stopPropagation();
      await api(`/api/materias/${m.id}`, { method: "DELETE" });
      if (String(selectedMateriaId) === String(m.id)) {
        selectedMateriaId = "TODAS";
        $("tarefas-titulo").textContent = "Todas as Tarefas";
      }
      showToast("Matéria removida.");
      await loadData();
    };

    list.appendChild(li);

    const opt = document.createElement("option");
    opt.value = m.id;
    opt.textContent = m.nome;
    select.appendChild(opt);
  });

  if (selectedMateriaId !== "TODAS") {
    select.value = selectedMateriaId;
  }

  list.querySelector('[data-id="TODAS"]').onclick = () => {
    selectedMateriaId = "TODAS";
    $("tarefas-titulo").textContent = "Todas as Tarefas";
    renderMaterias();
    renderTarefas();
  };
}

$("materia-form").onsubmit = async (e) => {
  e.preventDefault();
  try {
    await api("/api/materias", {
      method: "POST",
      body: JSON.stringify({
        nome: $("materia-nome").value.trim(),
        descricao: $("materia-cor").value
      })
    });
    $("materia-nome").value = "";
    showToast("Matéria adicionada!");
    await loadData();
  } catch (err) {
    showToast(err.message, true);
  }
};

$("tarefa-form").onsubmit = async (e) => {
  e.preventDefault();
  const idMateria = Number($("tarefa-materia").value);
  if (!idMateria) return showToast("Selecione uma matéria.", true);

  const prazoData = $("tarefa-prazo").value;
  if (prazoData && prazoData < getHojeISO()) {
    return showToast("Não é possível escolher uma data que já passou.", true);
  }

  const prazo = prazoData ? `${prazoData}T23:59:59` : null;
  const descricao = $("tarefa-descricao").value.trim();

  try {
    await api("/api/tarefas", {
      method: "POST",
      body: JSON.stringify({
        titulo: $("tarefa-titulo").value.trim(),
        descricao,
        idMateria,
        prazo
      })
    });
    $("tarefa-titulo").value = "";
    $("tarefa-descricao").value = "";
    $("tarefa-prazo").value = "";
    $("nota-drawer").classList.add("hidden");
    $("toggle-nota-btn").classList.remove("active");
    $("toggle-nota-btn").textContent = "+ Nota";
    showToast("Tarefa salva no caderno!");
    await loadData();
  } catch (err) {
    showToast(err.message, true);
  }
};

$("filtro-status").onchange = renderTarefas;

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderTarefas() {
  const container = $("tarefas-list");
  const statusFiltro = $("filtro-status").value;

  const filtradas = tarefas.filter((t) => {
    const matId = t.idMateria ?? t.materiaId;
    const matchMat = selectedMateriaId === "TODAS" || String(matId) === String(selectedMateriaId);
    const matchStatus = statusFiltro === "TODAS" || t.status === statusFiltro;
    return matchMat && matchStatus;
  });

  if (filtradas.length === 0) {
    container.innerHTML = `<p class="empty">Nenhuma tarefa por aqui ainda ✿</p>`;
    return;
  }

  container.innerHTML = "";
  filtradas.forEach((t) => {
    const matId = t.idMateria ?? t.materiaId;
    const mat = materias.find((m) => m.id === matId);
    const cor = getCorMateria(mat);
    const nomeMat = mat?.nome || "Matéria";
    const prazoFormatado = t.prazo ? t.prazo.split("T")[0].split("-").reverse().join("/") : "";

    const card = document.createElement("div");
    card.className = "tarefa-card";
    card.innerHTML = `
      <div class="tarefa-main">
        <span class="tarefa-title ${t.status === "CONCLUIDA" ? "done" : ""}">${escapeHTML(t.titulo)}</span>
        <div class="tarefa-meta">
          <span class="tag" style="background:${cor}18; border-color:${cor}55; color:${cor}"><span class="tag-dot" style="background:${cor}"></span>${escapeHTML(nomeMat)}</span>
          ${prazoFormatado ? `<span class="mono">Prazo: ${prazoFormatado}</span>` : ""}
        </div>
        <div class="nota-slot">
          ${t.descricao ? `<div class="tarefa-nota" style="border-left-color:${cor}">${escapeHTML(t.descricao)}</div>` : ""}
        </div>
      </div>
      <div class="tarefa-actions">
        <button class="btn soft small btn-nota-card" type="button" title="Adicionar ou editar anotação">${t.descricao ? "Editar nota" : "+ Nota"}</button>
        <select class="status-sel">
          <option value="PENDENTE" ${t.status === "PENDENTE" ? "selected" : ""}>Pendente</option>
          <option value="EM_ANDAMENTO" ${t.status === "EM_ANDAMENTO" ? "selected" : ""}>Em andamento</option>
          <option value="CONCLUIDA" ${t.status === "CONCLUIDA" ? "selected" : ""}>Concluída</option>
        </select>
        <button class="icon-del" title="Excluir">✕</button>
      </div>
    `;

    card.querySelector(".btn-nota-card").onclick = () => {
      const slot = card.querySelector(".nota-slot");
      if (slot.querySelector(".nota-editor-inline")) return;

      slot.innerHTML = `
        <div class="nota-editor-inline">
          <textarea class="nota-textarea" rows="3" placeholder="Escreva sua anotação...">${escapeHTML(t.descricao || "")}</textarea>
          <div class="nota-editor-actions">
            <button type="button" class="btn ghost small btn-cancel-nota">Cancelar</button>
            <button type="button" class="btn primary small btn-save-nota">Salvar nota</button>
          </div>
        </div>
      `;
      const textarea = slot.querySelector(".nota-textarea");
      textarea.focus();

      slot.querySelector(".btn-cancel-nota").onclick = () => renderTarefas();
      slot.querySelector(".btn-save-nota").onclick = async () => {
        const novaNota = textarea.value.trim();
        await api(`/api/tarefas/${t.id}`, {
          method: "PUT",
          body: JSON.stringify({
            titulo: t.titulo,
            descricao: novaNota,
            prazo: t.prazo || null,
            idMateria: matId
          })
        });
        showToast("Anotação atualizada!");
        await loadData();
      };
    };

    card.querySelector(".status-sel").onchange = async (e) => {
      const novoStatus = e.target.value;
      if (novoStatus === "CONCLUIDA" || t.status === "CONCLUIDA") {
        await api(`/api/tarefas/${t.id}/concluir?concluida=${novoStatus === "CONCLUIDA"}`, {
          method: "PATCH"
        });
      }
      if (novoStatus !== "CONCLUIDA") {
        await api(`/api/tarefas/${t.id}`, {
          method: "PUT",
          body: JSON.stringify({
            titulo: t.titulo,
            descricao: t.descricao || "",
            prazo: t.prazo || null,
            idMateria: matId
          })
        });
      }
      await loadData();
    };

    card.querySelector(".icon-del").onclick = async () => {
      await api(`/api/tarefas/${t.id}`, { method: "DELETE" });
      showToast("Removido.");
      await loadData();
    };

    container.appendChild(card);
  });
}

if (token) initApp();
