import { useEffect, useState } from "react";
import { Upload, RefreshCw, FilePlus2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import DocumentCard from "../Components/DocumentCard";
import UploadModal from "../Components/UploadModal";

function Dashboard() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showUploadModal, setShowUploadModal] = useState(false);

  const navigate = useNavigate();

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/documents");
      setDocuments(response.data.documents || []);
    } catch (err) {
      setError("Unable to load documents. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleDelete = async (documentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/documents/${documentId}`);
      fetchDocuments();
    } catch (err) {
      alert("Unable to delete document.");
    }
  };

  const handleChat = (documentId) => {
    navigate(`/chat/${documentId}`);
  };

  return (
    <div className="p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Documents</h1>
          <p className="text-slate-500 mt-1">
            Upload and chat with your PDF documents.
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-medium"
        >
          <Upload size={18} />
          Upload PDF
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">Total Documents</p>
          <h2 className="text-3xl font-bold mt-2">{documents.length}</h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">Processed</p>
          <h2 className="text-3xl font-bold text-green-600 mt-2">
            {documents.filter((doc) => doc.status === "processed").length}
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">Other Status</p>
          <h2 className="text-3xl font-bold text-amber-600 mt-2">
            {documents.filter((doc) => doc.status !== "processed").length}
          </h2>
        </div>
      </div>

      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold text-lg text-slate-800">
          Recent Documents
        </h2>

        <button
          onClick={fetchDocuments}
          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading documents...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : documents.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
          <FilePlus2 size={40} className="mx-auto text-slate-400" />
          <h3 className="font-semibold mt-4">No documents yet</h3>
          <p className="text-sm text-slate-500 mt-2">
            Upload your first PDF to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {documents.map((document) => (
            <DocumentCard
              key={document.id}
              document={document}
              onDelete={handleDelete}
              onChat={handleChat}
            />
          ))}
        </div>
      )}
      {showUploadModal && (
        <UploadModal
          onClose={() => setShowUploadModal(false)}
          onSuccess={fetchDocuments}
        />
      )}
    </div>
  );
}

export default Dashboard;
