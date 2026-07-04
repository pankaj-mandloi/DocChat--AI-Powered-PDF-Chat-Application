import { FileText, MessageCircle, Trash2, Loader2, CheckSquare, Square } from "lucide-react";
import { useNavigate } from "react-router-dom";
import StatusBadge from "../../components/StatusBadge";

const formatFileSize = (bytes) => {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function DocumentCard({ doc, selectMode, isSelected, onCardClick, onDelete }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => onCardClick(doc)}
      className={`bg-white rounded-2xl border shadow-sm transition-all duration-150 p-4 sm:p-5 flex flex-col gap-4
        ${selectMode ? "cursor-pointer" : ""}
        ${isSelected ? "border-green-500 ring-2 ring-green-100" : "border-gray-100 hover:shadow-lg hover:-translate-y-0.5 hover:border-green-100"}
        ${selectMode && doc.status !== "ready" ? "opacity-50" : ""}
      `}
    >
      <div className="flex items-start gap-3">
        {selectMode ? (
          <div className="flex-shrink-0 mt-0.5">
            {isSelected
              ? <CheckSquare size={20} className="text-green-600" />
              : <Square size={20} className="text-gray-300" />
            }
          </div>
        ) : (
          <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <FileText size={20} className="text-green-600" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-800 truncate text-sm">{doc.fileName}</h3>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-xs text-gray-400">
              {new Date(doc.createdAt).toLocaleDateString("en-US", {
                day: "numeric", month: "short", year: "numeric"
              })}
            </p>
            {doc.fileSize && (
              <>
                <span className="text-gray-300 text-xs">·</span>
                <span className="text-xs text-gray-400">{formatFileSize(doc.fileSize)}</span>
              </>
            )}
            {doc.pageCount > 0 && (
              <>
                <span className="text-gray-300 text-xs">·</span>
                <span className="text-xs text-gray-400">{doc.pageCount}p</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <StatusBadge status={doc.status} />
        {doc.chunkCount > 0 && (
          <span className="text-xs text-gray-400">{doc.chunkCount} chunks</span>
        )}
      </div>

      {!selectMode && (
        <div className="flex items-center gap-2 mt-auto" onClick={(e) => e.stopPropagation()}>
          {doc.status === "ready" && (
            <button
              onClick={() => navigate(`/chat/${doc._id}`)}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 sm:py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all duration-150 text-sm font-medium"
            >
              <MessageCircle size={14} /> Chat
            </button>
          )}
          {doc.status === "processing" && (
            <div className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-yellow-50 text-yellow-600 rounded-xl text-sm">
              <Loader2 size={14} className="animate-spin" /> Processing...
            </div>
          )}
          <button
            onClick={() => onDelete(doc._id)}
            className="flex items-center justify-center p-2 text-red-400 border border-red-100 rounded-xl hover:bg-red-50 hover:border-red-200 transition-all duration-150"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )}
    </div>
  );
}