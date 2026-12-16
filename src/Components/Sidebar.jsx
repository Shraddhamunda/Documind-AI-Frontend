
import { FileText, MessageSquare, Brain, Settings } from 'lucide-react'
import { NavLink } from 'react-router-dom'

function Sidebar() {
  const links = [
    { name: 'Documents', path: '/', icon: FileText },
    { name: 'Chat History', path: '/chat', icon: MessageSquare },
  ]

  return (
    <aside className="w-64 min-h-screen bg-slate-950 text-white p-5 flex flex-col">
      <div className="flex items-center gap-3 mb-12">
        <div className="bg-blue-600 p-2 rounded-xl">
          <Brain size={24} />
        </div>
        <div>
          <h1 className="text-lg font-bold">DocuMind AI</h1>
          <p className="text-xs text-slate-400">Document Intelligence</p>
        </div>
      </div>

      <p className="text-xs uppercase text-slate-500 mb-4">
        Workspace
      </p>

      <nav className="space-y-2">
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={name}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Icon size={19} />
            <span className="text-sm font-medium">{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-slate-800 pt-5">
        <div className="flex items-center gap-3 text-slate-400">
          <Settings size={18} />
          <span className="text-sm">Settings</span>
        </div>
        <p className="text-xs text-slate-600 mt-5">
          DocuMind AI · Portfolio Project
        </p>
      </div>
    </aside>
  )
}

export default Sidebar
