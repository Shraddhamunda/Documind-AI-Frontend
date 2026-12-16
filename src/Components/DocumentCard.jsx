
import { FileText, MessageSquare, Trash2 } from 'lucide-react'

function DocumentCard({ document, onDelete, onChat }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-md transition">
      <div className="flex items-start justify-between">
        <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
          <FileText size={25} />
        </div>

        <button
          onClick={() => onDelete(document.id)}
          className="text-slate-400 hover:text-red-500"
          title="Delete document"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <h3 className="font-semibold text-slate-800 mt-4 truncate">
        {document.filename}
      </h3>

      <div className="flex items-center justify-between mt-2">
        <span className="text-xs text-slate-500">
          {document.created_at
            ? new Date(document.created_at).toLocaleDateString()
            : 'Date unavailable'}
        </span>

        <span className={`text-xs px-2 py-1 rounded-full ${
          document.status === 'processed'
            ? 'bg-green-50 text-green-700'
            : 'bg-amber-50 text-amber-700'
        }`}>
          {document.status}
        </span>
      </div>

      <button
        onClick={() => onChat(document.id)}
        className="mt-5 w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-blue-700 text-white py-2.5 rounded-xl text-sm transition"
      >
        <MessageSquare size={16} />
        Chat with document
      </button>
    </div>
  )
}

export default DocumentCard
