// Modelo de Datos para almacenar las tareas(Array)
let tasks = [];

// Elementos del DOM
const taskListEl = document.getElementById('taskList');
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addTaskBtn'); 
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const statsCounter = document.getElementById('statsCounter');

//Cargar tareas del localStorage al iniciar
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
        renderTasks();
    }
}

// Guardar tareas en el localStorage
function saveTasks() {
    console.log('Guardando tareas:', tasks);
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Actualizar contador de estadisticas
function updateStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    const pendingTasks = totalTasks - completedTasks;

    statsCounter.textContent = ` Total: ${totalTasks} | Completadas: ${completedTasks} | Pendientes: ${pendingTasks}`;
}

// Renderizar todas las tareas
function renderTasks() {
    if (tasks.length === 0) {
        taskListEl.innerHTML = '<div class="empty-state"> * No hay tareas. !Agrega una</div>';
        updateStats();
        return;
    }

    taskListEl.innerHTML = tasks.map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
            <span class="task-text">${escapeHTML(task.text)}</span>
            <button class="delete-task-btn" data-id="${task.id}"></button>
        </div>
    `).join(''); 

    // Agregar event listeners a los checkboxes
    // document.querySelectorAll('.task-checkbox').forEach(checkbox => {
    //    addBtn.addEventListener('click', (e) => {
    //         const taskId = parseInt(e.target.dataset.id);
    //         deleteSingleTask(taskId);
    //     });
    // });
    const checkboxes = document.querySelectorAll('.task-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const taskId = parseInt(e.target.getAttribute('data-id'));
            //Buscar la tarea y cambiar su estado completed
            const task = tasks.find(t => t.id === taskId);
            if (task) {
                task.completed = e.target.checked;
                saveTasks();
                renderTasks();
            }
        });
    });

    // Tambien los botonesde eliminar individual
    const deleteBtns = document.querySelectorAll('.delete-task-btn');
    deleteBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const taskId = parseInt(e.target.getAttribute('data-id'));
            tasks = tasks.filter(t => t.id !== taskId);
            saveTasks();
            renderTasks();
        });
    });


    updateStats();
    saveTasks();
} 

// Funcion para escapar HTML y prevenir XSS
function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Agregar una nueva tarea
function addTask() {
    const text = taskInput.value;

    if (!text.trim()) {
        alert('* Por favor, escribe una tarea');
        return false;
    }

    const newTask = {
        id: Date.now(),
        text: text.trim(),
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    taskInput.value = '';
    taskInput.focus();
    return true;
}

// Marcar / Desmarcar tarea como completada
function toggleTaskCompletion(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
} 

// Eliminar una sola tarea
function deleteSingleTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasks();
    renderTasks();
}

// ELiminar solo las tareas completadas
function clearCompletedTasks() {
    const completedTasks = tasks.filter(task => task.completed);

    if (completedTasks.length === 0) {
        alert('# No hay tareas completadas para eliminar');
        return;
    }

    if (confirm(`* Eliminar ${completedTasks.length} tarea(s) completada(s) `)) {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
        alert('- Tareas Completadas Elimindas -');
    }
}

// Event Listeners
addBtn.addEventListener('click', addTask);
clearCompleteBtn.addEventListener('click', clearCompletedTasks);

// Permitir agregar tarea con Enter
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addTask();
    }
});

loadTasks();

// Atajo de teclado: Ctrl+Shift+C para eliminar completadas
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'c') {
        e.preventDefault();
        clearCompletedTasks();
    }
});