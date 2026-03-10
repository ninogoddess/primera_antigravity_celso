import { useState, useMemo } from 'react';
import { 
  Plus, 
  Play, 
  Check, 
  RotateCcw, 
  Edit2, 
  Trash2, 
  Save, 
  X,
  ListTodo
} from 'lucide-react';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const addTask = (e) => {
    e.preventDefault();
    const cleanTitle = newTaskTitle.trim();
    if (!cleanTitle) return;
    
    if (cleanTitle.length > 200) {
      alert("El nombre de la tarea no puede exceder los 200 caracteres.");
      return;
    }

    const newTask = {
      id: crypto.randomUUID(),
      title: cleanTitle,
      status: 'pending' // pending | in_progress | completed
    };

    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
  };

  const changeStatus = (id, newStatus) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, status: newStatus } : t));
  };

  const startEditing = (task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
    setEditTitle('');
  };

  const saveEdit = (id) => {
    const cleanTitle = editTitle.trim();
    if (!cleanTitle) {
      alert("El título de la tarea no puede estar vacío.");
      return;
    }
    if (cleanTitle.length > 200) {
      alert("El nombre de la tarea no puede exceder los 200 caracteres.");
      return;
    }

    setTasks(tasks.map(t => t.id === id ? { ...t, title: cleanTitle } : t));
    setEditingTaskId(null);
  };

  const deleteTask = (id) => {
    if (window.confirm("¿Estás seguro de que deseas eliminar esta tarea?")) {
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  // Computations
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  const progressPercentage = totalTasks === 0 
    ? 0 
    : Math.round((completedTasks.length / totalTasks) * 100);

  const allCompleted = totalTasks > 0 && completedTasks.length === totalTasks;

  return (
    <div className="app-container">
      
      <header className="header-section">
        <div className="hero-header">
          <div>
            <h1 className="page-title">Mis Tareas</h1>
            <p className="page-subtitle">Organiza tus tareas de forma clara y rápida.</p>
          </div>
        </div>

        {/* Form to add task */}
        <form className="task-form" onSubmit={addTask}>
          <input
            type="text"
            className="task-input"
            placeholder="¿Qué necesitas hacer hoy?"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            maxLength={200}
            autoFocus
          />
          <button 
            type="submit" 
            className="btn-primary"
            disabled={!newTaskTitle.trim()}
          >
            <Plus size={20} />
            <span>Agregar tarea</span>
          </button>
        </form>

        {/* Global Progress */}
        <div className="progress-container">
          <div className="progress-header">
            <span>Progreso General</span>
            <span>{progressPercentage}% completado</span>
          </div>
          <div className="progress-track">
            <div 
              className="progress-fill" 
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card total">
            <span className="stat-value">{totalTasks}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat-card pending">
            <span className="stat-value">{pendingTasks.length}</span>
            <span className="stat-label">Pendientes</span>
          </div>
          <div className="stat-card progress">
            <span className="stat-value">{inProgressTasks.length}</span>
            <span className="stat-label">En progreso</span>
          </div>
          <div className="stat-card completed">
            <span className="stat-value">{completedTasks.length}</span>
            <span className="stat-label">Completadas</span>
          </div>
        </div>
      </header>

      {/* Motivational message */}
      {allCompleted && (
        <div className="motivational-message">
          🎉 ¡Todo listo! Has completado todas tus metas.
        </div>
      )}

      {/* Kanban Board */}
      <main className="board">
        {/* PENDING COLUMN */}
        <section className="column pending">
          <div className="column-header">
            <h2 className="column-title">Pendientes</h2>
            <span className="column-badge">{pendingTasks.length}</span>
          </div>
          
          <div className="task-list">
            {pendingTasks.length === 0 ? (
              <div className="empty-state">
                <ListTodo size={32} />
                <p>No hay tareas pendientes</p>
              </div>
            ) : (
              pendingTasks.map(task => (
                <div key={task.id} className="task-card">
                  <div className="task-content">
                    {editingTaskId === task.id ? (
                      <input 
                        type="text"
                        className="task-edit-input"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onBlur={() => saveEdit(task.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(task.id);
                          if (e.key === 'Escape') cancelEditing();
                        }}
                        autoFocus
                      />
                    ) : (
                      <h3 className="task-title">{task.title}</h3>
                    )}
                  </div>
                  <div className="task-actions">
                    {editingTaskId !== task.id && (
                      <>
                        <button className="btn-icon play" title="Iniciar (En progreso)" onClick={() => changeStatus(task.id, 'in_progress')}>
                          <Play size={18} />
                        </button>
                        <button className="btn-icon check" title="Marcar completada" onClick={() => changeStatus(task.id, 'completed')}>
                          <Check size={18} />
                        </button>
                        <button className="btn-icon edit" title="Editar tarea" onClick={() => startEditing(task)}>
                          <Edit2 size={18} />
                        </button>
                        <button className="btn-icon delete" title="Eliminar tarea" onClick={() => deleteTask(task.id)}>
                          <Trash2 size={18} />
                        </button>
                      </>
                    )}
                    {editingTaskId === task.id && (
                      <>
                        <button className="btn-icon save" title="Guardar cambios" onClick={() => saveEdit(task.id)}>
                          <Save size={18} />
                        </button>
                        <button className="btn-icon" title="Cancelar" onClick={cancelEditing}>
                          <X size={18} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* IN PROGRESS COLUMN */}
        <section className="column progress">
          <div className="column-header">
            <h2 className="column-title">En progreso</h2>
            <span className="column-badge">{inProgressTasks.length}</span>
          </div>
          
          <div className="task-list">
            {inProgressTasks.length === 0 ? (
              <div className="empty-state">
                <Play size={32} />
                <p>No hay tareas en progreso</p>
              </div>
            ) : (
              inProgressTasks.map(task => (
                <div key={task.id} className="task-card">
                  <div className="task-content">
                    {editingTaskId === task.id ? (
                      <input 
                        type="text"
                        className="task-edit-input"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onBlur={() => saveEdit(task.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(task.id);
                          if (e.key === 'Escape') cancelEditing();
                        }}
                        autoFocus
                      />
                    ) : (
                      <h3 className="task-title">{task.title}</h3>
                    )}
                  </div>
                  <div className="task-actions">
                    {editingTaskId !== task.id && (
                      <>
                        <button className="btn-icon undo" title="Volver a Pendiente" onClick={() => changeStatus(task.id, 'pending')}>
                          <RotateCcw size={18} />
                        </button>
                        <button className="btn-icon check" title="Marcar completada" onClick={() => changeStatus(task.id, 'completed')}>
                          <Check size={18} />
                        </button>
                        <button className="btn-icon edit" title="Editar tarea" onClick={() => startEditing(task)}>
                          <Edit2 size={18} />
                        </button>
                        <button className="btn-icon delete" title="Eliminar tarea" onClick={() => deleteTask(task.id)}>
                          <Trash2 size={18} />
                        </button>
                      </>
                    )}
                    {editingTaskId === task.id && (
                      <>
                        <button className="btn-icon save" title="Guardar cambios" onClick={() => saveEdit(task.id)}>
                          <Save size={18} />
                        </button>
                        <button className="btn-icon" title="Cancelar" onClick={cancelEditing}>
                          <X size={18} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* COMPLETED COLUMN */}
        <section className="column completed">
          <div className="column-header">
            <h2 className="column-title">Completadas</h2>
            <span className="column-badge">{completedTasks.length}</span>
          </div>
          
          <div className="task-list">
            {completedTasks.length === 0 ? (
              <div className="empty-state">
                <Check size={32} />
                <p>Aún no has completado tareas</p>
              </div>
            ) : (
              completedTasks.map(task => (
                <div key={task.id} className="task-card completed">
                  <div className="task-content">
                    {editingTaskId === task.id ? (
                      <input 
                        type="text"
                        className="task-edit-input"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onBlur={() => saveEdit(task.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(task.id);
                          if (e.key === 'Escape') cancelEditing();
                        }}
                        autoFocus
                      />
                    ) : (
                      <h3 className="task-title">{task.title}</h3>
                    )}
                  </div>
                  <div className="task-actions">
                    {editingTaskId !== task.id && (
                      <>
                        <button className="btn-icon undo" title="Reabrir a Pendiente" onClick={() => changeStatus(task.id, 'pending')}>
                          <RotateCcw size={18} />
                        </button>
                        <button className="btn-icon edit" title="Editar tarea" onClick={() => startEditing(task)}>
                          <Edit2 size={18} />
                        </button>
                        <button className="btn-icon delete" title="Eliminar tarea" onClick={() => deleteTask(task.id)}>
                          <Trash2 size={18} />
                        </button>
                      </>
                    )}
                    {editingTaskId === task.id && (
                      <>
                        <button className="btn-icon save" title="Guardar cambios" onClick={() => saveEdit(task.id)}>
                          <Save size={18} />
                        </button>
                        <button className="btn-icon" title="Cancelar" onClick={cancelEditing}>
                          <X size={18} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

    </div>
  );
}

export default App;
