
import { Search, Bell } from 'lucide-react'

function Header() {
  return (
    <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-semibold text-slate-800">
          Document Workspace
        </h2>
        <p className="text-sm text-slate-500">
          Manage and explore your documents
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 rounded-lg hover:bg-slate-100">
          <Search size={20} className="text-slate-500" />
        </button>
        <button className="p-2 rounded-lg hover:bg-slate-100">
          <Bell size={20} className="text-slate-500" />
        </button>
        <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold">
          D
        </div>
      </div>
    </header>
  )
}

export default Header
