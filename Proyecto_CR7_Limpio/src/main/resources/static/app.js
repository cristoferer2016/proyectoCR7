const API_URL = "http://localhost:8080";
let credentials = null;

const loginPanel = document.getElementById("loginPanel");
const appPanel = document.getElementById("appPanel");
const sessionUserSpan = document.getElementById("sessionUser");
const toast = document.getElementById("toast");

function showToast(message, isError = false) {
    toast.textContent = message;
    toast.style.borderLeftColor = isError ? "var(--danger)" : "var(--success)";
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 3000);
}

// === API HELPER ===
async function apiCall(endpoint, method = "GET", body = null) {
    const headers = { "Content-Type": "application/json" };
    if (credentials) {
        headers["Authorization"] = "Basic " + btoa(credentials.username + ":" + credentials.password);
    }

    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);

    const res = await fetch(API_URL + endpoint, options);

    if (res.status === 401) {
        throw new Error("401");
    }

    if (!res.ok) {
        if (res.status === 204) return null;
        throw new Error("Error en peticion");
    }

    if (res.status === 204) return null;
    return res.json();
}

// === LOGIN ===
document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const u = document.getElementById("username").value;
    const p = document.getElementById("password").value;

    credentials = { username: u, password: p };

    try {
        const profile = await apiCall("/user/me");
        const dashboard = await apiCall("/task/dashboard");
        
        loginPanel.classList.add("hidden");
        appPanel.classList.remove("hidden");
        sessionUserSpan.textContent = "Hola, " + u;
        document.getElementById("logoutBtn").classList.remove("hidden");
        
        if (profile.role === 'ADMIN') {
            document.getElementById("navUsersBtn").classList.remove("hidden");
        } else {
            document.getElementById("navUsersBtn").classList.add("hidden");
        }
        
        loadTasks();
        showToast("Sesión iniciada correctamente");
    } catch (err) {
        credentials = null;
        if (err.message === "401") {
            alert("Credenciales incorrectas. (Error 401)");
        } else {
            alert("No se pudo conectar al servidor.");
        }
    }
});

// === REGISTER PANEL TOGGLE ===
document.getElementById("showRegisterBtn").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("registerForm").classList.remove("hidden");
    document.getElementById("loginTitle").textContent = "Crear Cuenta";
    document.getElementById("demoHint").classList.add("hidden");
});

document.getElementById("showLoginBtn").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("registerForm").classList.add("hidden");
    document.getElementById("loginForm").classList.remove("hidden");
    document.getElementById("loginTitle").textContent = "Iniciar Sesión";
    document.getElementById("demoHint").classList.remove("hidden");
});

// === REGISTER SUBMIT ===
document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const u = document.getElementById("regUsername").value;
    const email = document.getElementById("regEmail").value;
    const fullname = document.getElementById("regFullname").value;
    const p1 = document.getElementById("regPassword").value;
    const p2 = document.getElementById("regPassword2").value;
    
    if(p1 !== p2) {
        alert("Las contraseñas no coinciden");
        return;
    }
    
    // We don't have credentials yet, but we need to post to an open endpoint
    const body = { username: u, email, fullname, password: p1 };
    
    try {
        const res = await fetch(API_URL + "/user/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
        
        if (!res.ok) throw new Error("Error en registro");
        
        showToast("Cuenta creada. Ahora puedes iniciar sesión.");
        document.getElementById("registerForm").reset();
        document.getElementById("showLoginBtn").click();
        
        // Auto-fill login form
        document.getElementById("username").value = u;
        document.getElementById("password").value = "";
    } catch(err) {
        alert("Error al registrar la cuenta. Es posible que el usuario ya exista.");
    }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
    credentials = null;
    appPanel.classList.add("hidden");
    loginPanel.classList.remove("hidden");
    sessionUserSpan.textContent = "Sin sesión";
    document.getElementById("logoutBtn").classList.add("hidden");
    
    // Switch to first tab by default to avoid users tab being active but hidden
    document.querySelector(".nav-btn[data-tab='tasks']").click();
    
    showToast("Sesión cerrada");
});

// === TABS ===
document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
        document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
        document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));

        const target = e.currentTarget.dataset.tab;
        e.currentTarget.classList.add("active");
        document.getElementById(target).classList.add("active");

        if (target === "tasks") loadTasks();
        if (target === "dashboard") loadDashboard();
        if (target === "users") loadUsers();
        if (target === "profile") loadProfile();
    });
});

// === TASKS ===
async function loadTasks(query = "") {
    try {
        const tasks = await apiCall("/task/" + query);
        const list = document.getElementById("taskList");
        list.innerHTML = "";

        tasks.forEach(t => {
            const card = document.createElement("div");
            card.className = "card " + (t.completed ? "completed" : "");
            
            card.innerHTML = `
                <div class="badges">
                    <span class="badge ${t.priority}">${t.priority}</span>
                    <span class="badge ${t.status}">${t.status}</span>
                </div>
                <h3>${t.title}</h3>
                <p>${t.description || "Sin descripción"}</p>
                <div class="card-actions">
                    <button class="btn-text" onclick="editTask(${t.id})">Editar</button>
                    <button class="btn-text" style="color:var(--danger)" onclick="deleteTask(${t.id})">Borrar</button>
                </div>
            `;
            list.appendChild(card);
        });
    } catch (e) {
        showToast("Error cargando tareas", true);
    }
}

document.getElementById("reloadTasksBtn").addEventListener("click", () => loadTasks());

document.getElementById("taskForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("taskId").value;
    
    const body = {
        title: document.getElementById("taskTitle").value,
        description: document.getElementById("taskDescription").value,
        deadline: document.getElementById("taskDeadline").value || null,
        priority: document.getElementById("taskPriority").value,
        status: document.getElementById("taskStatus").value,
        completed: document.getElementById("taskCompleted").checked
    };

    try {
        if (id) {
            await apiCall("/task/" + id, "PUT", body);
            showToast("Tarea actualizada");
        } else {
            await apiCall("/task/", "POST", body);
            showToast("Tarea creada");
        }
        document.getElementById("taskForm").reset();
        document.getElementById("taskId").value = "";
        loadTasks();
    } catch (err) {
        showToast("Error guardando tarea", true);
    }
});

document.getElementById("clearTaskFormBtn").addEventListener("click", () => {
    document.getElementById("taskForm").reset();
    document.getElementById("taskId").value = "";
});

window.deleteTask = async function(id) {
    if(!confirm("¿Borrar tarea?")) return;
    try {
        await apiCall("/task/" + id, "DELETE");
        showToast("Tarea eliminada");
        loadTasks();
    } catch(e) {
        showToast("Error al borrar", true);
    }
}

window.editTask = async function(id) {
    try {
        const t = await apiCall("/task/" + id);
        document.getElementById("taskId").value = t.id;
        document.getElementById("taskTitle").value = t.title;
        document.getElementById("taskDescription").value = t.description;
        if(t.deadline) document.getElementById("taskDeadline").value = t.deadline.substring(0,16);
        document.getElementById("taskPriority").value = t.priority;
        document.getElementById("taskStatus").value = t.status;
        document.getElementById("taskCompleted").checked = t.completed;
        showToast("Tarea cargada en formulario");
    } catch(e) {
        showToast("Error cargando tarea", true);
    }
}

document.getElementById("searchBtn").addEventListener("click", () => {
    const title = document.getElementById("searchTitle").value;
    if(title) {
        loadTasks("search/title?title=" + title);
    }
});

document.getElementById("resetSearchBtn").addEventListener("click", () => {
    document.getElementById("searchTitle").value = "";
    loadTasks();
});

// === DASHBOARD ===
async function loadDashboard() {
    try {
        const d = await apiCall("/task/dashboard");
        const c = document.getElementById("dashboardContent");
        
        c.innerHTML = `
            <div class="stat-box">
                <h4>Total</h4>
                <div class="number">${d.totalTasks}</div>
            </div>
            <div class="stat-box">
                <h4>Completadas</h4>
                <div class="number">${d.completedTasks}</div>
            </div>
            <div class="stat-box">
                <h4>Pendientes</h4>
                <div class="number">${d.pendingTasks}</div>
            </div>
            <div class="stat-box">
                <h4>Vencidas</h4>
                <div class="number">${d.expiredTasks}</div>
            </div>
        `;
    } catch(e) {
        showToast("Error cargando dashboard", true);
    }
}
document.getElementById("reloadDashboardBtn").addEventListener("click", loadDashboard);

// === USERS ===
async function loadUsers() {
    try {
        const users = await apiCall("/user/");
        const list = document.getElementById("userList");
        list.innerHTML = "";
        
        users.forEach(u => {
            list.innerHTML += `
                <div class="card">
                    <h3>${u.username}</h3>
                    <p>${u.fullname} (${u.role})</p>
                    <p style="font-size:0.8rem;color:var(--text-muted)">${u.email}</p>
                </div>
            `;
        });
    } catch(e) {
        showToast("Error cargando usuarios", true);
    }
}
document.getElementById("reloadUsersBtn").addEventListener("click", loadUsers);

// === PROFILE ===
async function loadProfile() {
    try {
        const u = await apiCall("/user/me");
        document.getElementById("profileUsername").value = u.username;
        document.getElementById("profileEmail").value = u.email;
        document.getElementById("profileFullname").value = u.fullname;
    } catch(e) {
        showToast("Error cargando perfil", true);
    }
}

document.getElementById("profileForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = {
        username: document.getElementById("profileUsername").value,
        email: document.getElementById("profileEmail").value,
        fullname: document.getElementById("profileFullname").value
    };
    
    const pass = document.getElementById("profilePassword").value;
    if(pass) body.password = pass;
    
    try {
        const u = await apiCall("/user/me", "PUT", body);
        credentials.username = u.username;
        if(pass) credentials.password = pass;
        
        sessionUserSpan.textContent = "Hola, " + u.username;
        document.getElementById("profilePassword").value = "";
        showToast("Perfil actualizado correctamente");
    } catch(e) {
        showToast("Error actualizando perfil", true);
    }
});
