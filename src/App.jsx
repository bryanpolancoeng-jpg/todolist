import { useEffect, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'todolist-react-bryan:tareas'

const FILTROS = {
  todas: () => true,
  pendientes: (tarea) => !tarea.completada,
  completadas: (tarea) => tarea.completada,
}

function cargarTareas() {
  try {
    const guardadas = localStorage.getItem(STORAGE_KEY)
    return guardadas ? JSON.parse(guardadas) : []
  } catch {
    return []
  }
}

function App() {
  const [tareas, setTareas] = useState(cargarTareas)
  const [texto, setTexto] = useState('')
  const [filtro, setFiltro] = useState('todas')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tareas))
    } catch {
      // Si el navegador bloquea el almacenamiento, la app sigue funcionando en memoria.
    }
  }, [tareas])

  const agregarTarea = (evento) => {
    evento.preventDefault()
    const limpio = texto.trim()
    if (!limpio) return
    setTareas((actuales) => [
      ...actuales,
      { id: crypto.randomUUID(), texto: limpio, completada: false },
    ])
    setTexto('')
  }

  const alternarTarea = (id) =>
    setTareas((actuales) =>
      actuales.map((t) => (t.id === id ? { ...t, completada: !t.completada } : t)),
    )

  const eliminarTarea = (id) =>
    setTareas((actuales) => actuales.filter((t) => t.id !== id))

  const limpiarCompletadas = () =>
    setTareas((actuales) => actuales.filter((t) => !t.completada))

  const visibles = tareas.filter(FILTROS[filtro])
  const pendientes = tareas.filter(FILTROS.pendientes).length
  const hayCompletadas = tareas.some((t) => t.completada)

  return (
    <main className="app">
      <header className="app__header">
        <h1>Seccion de tareas :D</h1>
        <p>Organiza lo que tienes pendiente y márcalo cuando lo termines.</p>
      </header>

      <form className="nueva" onSubmit={agregarTarea}>
        <input
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="¿Qué necesitas hacer?"
          aria-label="Nueva tarea"
          autoFocus
        />
        <button type="submit" disabled={!texto.trim()}>
          Guardar
        </button>
      </form>

      <nav className="filtros" aria-label="Filtrar tareas">
        {Object.keys(FILTROS).map((nombre) => (
          <button
            key={nombre}
            type="button"
            className={filtro === nombre ? 'activo' : ''}
            aria-pressed={filtro === nombre}
            onClick={() => setFiltro(nombre)}
          >
            {nombre.charAt(0).toUpperCase() + nombre.slice(1)}
          </button>
        ))}
      </nav>

      {visibles.length === 0 ? (
        <p className="vacio">
          {tareas.length === 0
            ? 'Aún no tienes tareas. Agrega la primera.'
            : 'No hay tareas en esta vista.'}
        </p>
      ) : (
        <ul className="lista">
          {visibles.map((tarea) => (
            <li key={tarea.id} className={tarea.completada ? 'hecha' : ''}>
              <label>
                <input
                  type="checkbox"
                  checked={tarea.completada}
                  onChange={() => alternarTarea(tarea.id)}
                />
                <span>{tarea.texto}</span>
              </label>
              <button
                type="button"
                className="eliminar"
                onClick={() => eliminarTarea(tarea.id)}
                aria-label={`Eliminar tarea: ${tarea.texto}`}
              >
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}

      <footer className="pie">
        <span>
          {pendientes} {pendientes === 1 ? 'tarea pendiente' : 'tareas pendientes'}
        </span>
        <button type="button" onClick={limpiarCompletadas} disabled={!hayCompletadas}>
          Limpiar completadas
        </button>
      </footer>
    </main>
  )
}

export default App
