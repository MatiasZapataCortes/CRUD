const api = "/api/tareas";

const el = {
  form: document.getElementById("form-tarea"),
  id: document.getElementById("tarea-id"),
  titulo: document.getElementById("titulo"),
  descripcion: document.getElementById("descripcion"),
  completada: document.getElementById("completada"),
  btnReset: document.getElementById("btn-limpiar"),
  list: document.getElementById("lista-tareas"),
  count: document.getElementById("contador"),
  flash: document.getElementById("flash"),
  formTitle: document.getElementById("form-titulo"),
};

function showError(message) {
  el.flash.hidden = false;
  el.flash.textContent = message;
  el.flash.className = "flash flash-error";
}

function hideError() {
  el.flash.hidden = true;
  el.flash.textContent = "";
}

function setFormMode(editing) {
  el.formTitle.textContent = editing ? "Editar tarea" : "Nueva tarea";
  el.btnReset.style.display = editing ? "inline-block" : "none";
}

function resetForm() {
  el.id.value = "";
  el.titulo.value = "";
  el.descripcion.value = "";
  el.completada.checked = false;
  setFormMode(false);
  hideError();
}

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: "Respuesta no válida del servidor." };
    }
  }
  if (!res.ok) {
    const msg = data?.error || res.statusText || "Error en la petición.";
    throw new Error(msg);
  }
  return data;
}

async function cargarTareas() {
  hideError();
  const tareas = await fetchJSON(api);
  el.count.textContent = `${tareas.length} ${
    tareas.length === 1 ? "tarea" : "tareas"
  }`;

  if (!tareas.length) {
    el.list.innerHTML =
      '<li class="empty-state">No hay tareas. Crea la primera arriba.</li>';
    return;
  }

  el.list.innerHTML = "";
  for (const t of tareas) {
    const li = document.createElement("li");
    li.className = "task-item" + (t.completada ? " completada" : "");

    const main = document.createElement("div");
    main.className = "task-main";

    const titulo = document.createElement("h3");
    titulo.className = "task-titulo";
    titulo.textContent = t.titulo;

    const meta = document.createElement("p");
    meta.className = "task-meta";
    meta.textContent = `ID ${t.id} · ${t.creada_en || ""}`;

    main.appendChild(titulo);
    main.appendChild(meta);

    if (t.descripcion) {
      const desc = document.createElement("p");
      desc.className = "task-desc";
      desc.textContent = t.descripcion;
      main.appendChild(desc);
    }

    if (t.completada) {
      const tag = document.createElement("span");
      tag.className = "tag-done";
      tag.textContent = "Completada";
      main.appendChild(tag);
    }

    const toolbar = document.createElement("div");
    toolbar.className = "task-toolbar";

    const btnEdit = document.createElement("button");
    btnEdit.type = "button";
    btnEdit.className = "btn-ghost";
    btnEdit.textContent = "Editar";
    btnEdit.addEventListener("click", () => {
      el.id.value = String(t.id);
      el.titulo.value = t.titulo;
      el.descripcion.value = t.descripcion || "";
      el.completada.checked = !!t.completada;
      setFormMode(true);
      hideError();
      el.titulo.focus();
    });

    const btnToggle = document.createElement("button");
    btnToggle.type = "button";
    btnToggle.className = "btn-secondary";
    btnToggle.textContent = t.completada ? "Desmarcar" : "Completar";
    btnToggle.addEventListener("click", async () => {
      try {
        await fetchJSON(`${api}/${t.id}`, {
          method: "PUT",
          body: JSON.stringify({
            titulo: t.titulo,
            descripcion: t.descripcion || "",
            completada: !t.completada,
          }),
        });
        await cargarTareas();
      } catch (e) {
        showError(e.message);
      }
    });

    const btnDel = document.createElement("button");
    btnDel.type = "button";
    btnDel.className = "btn-danger";
    btnDel.textContent = "Eliminar";
    btnDel.addEventListener("click", async () => {
      if (!confirm("¿Eliminar esta tarea?")) return;
      try {
        await fetchJSON(`${api}/${t.id}`, { method: "DELETE" });
        await cargarTareas();
        if (el.id.value === String(t.id)) resetForm();
      } catch (e) {
        showError(e.message);
      }
    });

    toolbar.appendChild(btnEdit);
    toolbar.appendChild(btnToggle);
    toolbar.appendChild(btnDel);

    li.appendChild(main);
    li.appendChild(toolbar);
    el.list.appendChild(li);
  }
}

el.form.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideError();
  const id = el.id.value.trim();
  const titulo = el.titulo.value.trim();
  const descripcion = el.descripcion.value.trim();
  const completada = el.completada.checked;

  if (!titulo) {
    showError("El título es obligatorio.");
    return;
  }

  try {
    if (id) {
      await fetchJSON(`${api}/${id}`, {
        method: "PUT",
        body: JSON.stringify({ titulo, descripcion, completada }),
      });
    } else {
      await fetchJSON(api, {
        method: "POST",
        body: JSON.stringify({ titulo, descripcion, completada }),
      });
    }
    resetForm();
    await cargarTareas();
  } catch (err) {
    showError(err.message);
  }
});

el.btnReset.addEventListener("click", () => resetForm());

cargarTareas().catch((e) => showError(e.message));
