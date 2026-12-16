
import { useState } from 'react'
import { Upload, X, FileText, LoaderCircle } from 'lucide-react'
import api from '../services/api'

function UploadModal({ onClose, onSuccess }) {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a PDF file.')
      return
    }

    if (file.type !== 'application/pdf') {
      setError('Only PDF files are allowed.')
      return
    }

    try {
      setLoading(true)
      setError('')

      // 1. Generate presigned URL
      const response = await api.post(
        '/documents/generate-upload-url',
        { filename: file.name,
          content_type: file.type || 'application/pdf'
         }
      )

      const { upload_url, object_key } = response.data

      // 2. Upload directly to S3
      await fetch(upload_url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/pdf',
        },
        body: file,
      }).then(async (res) => {
        if (!res.ok) {
          throw new Error('S3 upload failed.')
        }
      })

      // 3. Process the uploaded PDF
      await api.post('/documents/extract-text', {
        object_key,
      })

      // 4. Refresh dashboard
      onSuccess()
      onClose()

    } catch (err) {
      console.error("Upload error:", err.response?.data || err)

  const detail = err.response?.data?.detail

  if (Array.isArray(detail)) {
    setError(
      detail.map(item => `${item.loc.join(" → ")}: ${item.msg}`).join(" | ")
    )
  } else if (typeof detail === "string") {
    setError(detail)
  } else {
    setError(err.message || "Upload failed. Please try again.")
  }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6">

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Upload PDF</h2>

          <button onClick={onClose} disabled={loading}>
            <X />
          </button>
        </div>

        <label className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center cursor-pointer hover:border-blue-500">
          <FileText size={36} className="text-blue-600 mb-3" />

          <span className="font-medium text-slate-700">
            {file ? file.name : 'Choose a PDF file'}
          </span>

          <span className="text-xs text-slate-500 mt-2">
            PDF files only
          </span>

          <input
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              setFile(e.target.files?.[0] || null)
              setError('')
            }}
          />
        </label>

        {error && (
          <p className="text-sm text-red-600 mt-3">{error}</p>
        )}

        <button
          onClick={handleUpload}
          disabled={loading || !file}
          className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white py-3 rounded-xl flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <LoaderCircle className="animate-spin" size={18} />
              Processing document...
            </>
          ) : (
            <>
              <Upload size={18} />
              Upload and Process
            </>
          )}
        </button>
      </div>
    </div>
  )
}

export default UploadModal
