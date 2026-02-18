import { Routes, Route, Link } from 'react-router-dom'
import FieldWorkList from './pages/FieldWorkList'
import FieldWorkDetail from './pages/FieldWorkDetail'
import CheckListLibrary from './pages/CheckListLibrary'

function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="border-b border-slate-200 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-6xl items-center gap-6">
          <Link to="/" className="text-lg font-semibold text-slate-800 hover:text-slate-600">
            FieldWork
          </Link>
          <Link to="/checklists" className="text-slate-600 hover:text-slate-800">
            Lista de chequeos
          </Link>
        </div>
      </nav>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          <Route path="/" element={<FieldWorkList />} />
          <Route path="/fieldwork/new" element={<FieldWorkDetail />} />
          <Route path="/fieldwork/:id" element={<FieldWorkDetail />} />
          <Route path="/checklists" element={<CheckListLibrary />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
