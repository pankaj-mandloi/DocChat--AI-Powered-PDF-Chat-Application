import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FolderOpen, AlertCircle, Layers, CheckSquare,
  MessageCircle, Search, X
} from "lucide-react";
import Navbar from "../../components/Navbar";
import DocumentCard from "../../features/documents/DocumentCard";
import UploadZone from "../../features/documents/UploadZone";
import { useDocuments } from "../../features/documents/useDocuments";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { documents, isLoading, uploading, uploadError, handleUpload, handleDelete } = useDocuments();
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter documents by search query
  const filteredDocuments = useMemo(() => {
    if (!searchQuery.trim()) return documents;
    return documents.filter((d) =>
      d.fileName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [documents, searchQuery]);

  const readyDocuments = documents.filter((d) => d.status === "ready");

  const toggleSelectMode = () => {
    setSelectMode(!selectMode);
    setSelectedIds([]);
  };

  const handleCardClick = (doc) => {
    if (selectMode) {
      if (doc.status === "ready") {
        setSelectedIds((prev) =>
          prev.includes(doc._id) ? prev.filter((x) => x !== doc._id) : [...prev, doc._id]
        );
      }
      return;
    }
    if (doc.status === "ready") navigate(`/chat/${doc._id}`);
  };

  const handleStartChat = () => {
    if (selectedIds.length === 0) return;
    navigate(`/chat?docs=${selectedIds.join(",")}`);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="px-4 sm:px-6 lg:px-10 py-6 sm:py-8 pb-28">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Documents</h1>
            <p className="text-gray-500 text-sm mt-1">
              {documents.length} document{documents.length !== 1 ? "s" : ""} uploaded
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            {readyDocuments.length > 1 && (
              <button
                onClick={toggleSelectMode}
                className={`flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-xl font-medium text-sm transition-all duration-150 w-full sm:w-fit
                  ${selectMode
                    ? "bg-gray-800 text-white hover:bg-gray-900"
                    : "bg-white text-gray-700 border border-gray-200 hover:border-green-400 hover:shadow-sm"
                  }`}
              >
                <Layers size={16} />
                {selectMode ? "Cancel selection" : "Chat across documents"}
              </button>
            )}
            <UploadZone uploading={uploading} onUpload={handleUpload} />
          </div>
        </div>

        {/* Search bar — show only when documents exist */}
        {documents.length > 0 && (
          <div className="relative mb-6">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search documents..."
              className="w-full sm:w-72 pl-9 pr-9 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-green-100 focus:border-green-500 transition-all duration-150"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}

        {/* Select mode hint */}
        {selectMode && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl mb-6 text-sm animate-[fadeIn_0.15s_ease-out]">
            <CheckSquare size={16} />
            Select two or more ready documents, then start a combined chat.
          </div>
        )}

        {/* Upload error */}
        {uploadError && (
          <div className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm border border-red-100 animate-[fadeIn_0.15s_ease-out]">
            <AlertCircle size={16} /> {uploadError}
          </div>
        )}

        {/* Loading */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400 text-sm">Loading documents...</p>
          </div>

        ) : documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 sm:py-24 gap-4">
            <div className="w-20 h-20 bg-green-50 rounded-2xl flex items-center justify-center">
              <FolderOpen size={40} className="text-green-400" />
            </div>
            <div className="text-center">
              <p className="text-gray-700 font-semibold text-lg">No documents yet</p>
              <p className="text-gray-400 text-sm mt-1">Upload a PDF to start chatting</p>
            </div>
            <UploadZone uploading={uploading} onUpload={handleUpload} />
          </div>

        ) : filteredDocuments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
            <Search size={32} className="text-gray-300" />
            <p className="text-gray-600 font-medium">No documents found</p>
            <p className="text-gray-400 text-sm">Try a different search term</p>
            <button
              onClick={() => setSearchQuery("")}
              className="text-green-600 text-sm font-medium hover:underline"
            >
              Clear search
            </button>
          </div>

        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
            {filteredDocuments.map((doc) => (
              <DocumentCard
                key={doc._id}
                doc={doc}
                selectMode={selectMode}
                isSelected={selectedIds.includes(doc._id)}
                onCardClick={handleCardClick}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Floating action bar */}
      {selectMode && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 sm:px-6 lg:px-10 py-4 z-30 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] animate-[fadeIn_0.2s_ease-out]">
          <div className="flex items-center justify-between max-w-3xl mx-auto">
            <span className="text-sm text-gray-600">
              {selectedIds.length} document{selectedIds.length !== 1 ? "s" : ""} selected
            </span>
            <button
              onClick={handleStartChat}
              disabled={selectedIds.length === 0}
              className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700 hover:shadow-md transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <MessageCircle size={16} />
              Start chat
            </button>
          </div>
        </div>
      )}
    </div>
  );
}