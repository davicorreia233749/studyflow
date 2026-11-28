const API_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:8080"
  : "https://studyflow-4z8e.onrender.com";

let token = localStorage.getItem("sf_token") || "";
let userName = localStorage.getItem("sf_user") || "";
let materias = [];
let tarefas = [];
let selectedMateriaId = "TODAS";

const $ = (id) => document.getElementById(id);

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
  $("user-greeting").textContent = `Olá, ${userName}`;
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
      <div class="materia-info"><span class="color-badge" style="background:#64748b"></span>Todas as matérias</div>
    </li>
  `;

  select.innerHTML = `<option value="">Selecione a matéria...</option>`;

  materias.forEach((m) => {
    const cor = m.cor || "#6366f1";
    const li = document.createElement("li");
    li.className = `materia-item ${String(selectedMateriaId) === String(m.id) ? "active" : ""}`;
    li.innerHTML = `
      <div class="materia-info">
        <span class="color-badge" style="background:${cor}"></span>
        <span>${m.nome}</span>
      </div>
      <button class="icon-del" title="Excluir matéria" data-del="${m.id}">✕</button>
    `;
    li.onclick = (e) => {
      if (e.target.dataset.del) return;
      selectedMateriaId = m.id;
      $("tarefas-titulo").textContent = `Tarefas — ${m.nome}`;
      renderMaterias();
      renderTarefas();
    };
    li.querySelector("[data-del]").onclick = async () => {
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
        cor: $("materia-cor").value
      })
    });
    $("materia-nome").value = "";
    showToast("Matéria criada!");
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
  const prazo = prazoData ? `${prazoData}T23:59:59` : null;

  try {
    await api("/api/tarefas", {
      method: "POST",
      body: JSON.stringify({
        titulo: $("tarefa-titulo").value.trim(),
        descricao: "",
        idMateria,
        prazo
      })
    });
    $("tarefa-titulo").value = "";
    $("tarefa-prazo").value = "";
    showToast("Tarefa adicionada!");
    await loadData();
  } catch (err) {
    showToast(err.message, true);
  }
};

$("filtro-status").onchange = renderTarefas;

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
    container.innerHTML = `<p class="empty">Nenhuma tarefa encontrada neste filtro.</p>`;
    return;
  }

  container.innerHTML = "";
  filtradas.forEach((t) => {
    const matId = t.idMateria ?? t.materiaId;
    const mat = materias.find((m) => m.id === matId);
    const cor = mat?.cor || "#6366f1";
    const nomeMat = mat?.nome || "Matéria";
    const prazoFormatado = t.prazo ? t.prazo.split("T")[0].split("-").reverse().join("/") : "";

    const card = document.createElement("div");
    card.className = "tarefa-card";
    card.innerHTML = `
      <div class="tarefa-main">
        <span class="tarefa-title ${t.status === "CONCLUIDA" ? "done" : ""}">${t.titulo}</span>
        <div class="tarefa-meta">
          <span class="tag" style="background:${cor}">${nomeMat}</span>
          ${prazoFormatado ? `<span>Prazo: ${prazoFormatado}</span>` : ""}
        </div>
      </div>
      <div class="tarefa-actions">
        <select class="status-sel">
          <option value="PENDENTE" ${t.status === "PENDENTE" ? "selected" : ""}>Pendente</option>
          <option value="EM_ANDAMENTO" ${t.status === "EM_ANDAMENTO" ? "selected" : ""}>Em andamento</option>
          <option value="CONCLUIDA" ${t.status === "CONCLUIDA" ? "selected" : ""}>Concluída</option>
        </select>
        <button class="icon-del" title="Excluir tarefa">✕</button>
      </div>
    `;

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
      showToast("Tarefa excluída.");
      await loadData();
    };

    container.appendChild(card);
  });
}

if (token) initApp();
