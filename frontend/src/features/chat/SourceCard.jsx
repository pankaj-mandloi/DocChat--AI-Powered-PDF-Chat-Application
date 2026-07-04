import { FileText } from "lucide-react";

export default function SourceCard({ source, showDocBadge }) {
  return (
    <div className="bg-green-50 border border-green-200 rounded-xl px-3.5 py-2.5 text-xs ml-[42px] hover:border-green-300 hover:bg-green-100 transition-colors duration-150">
      <div className="flex items-center gap-1.5 mb-1 text-green-800 font-medium flex-wrap">
        <FileText size={12} />
        Page {source.pageNumber}
        {showDocBadge && source.documentName && (
          <span className="bg-green-200 text-green-900 px-1.5 py-0.5 rounded text-[10px] font-medium">
            {source.documentName}
          </span>
        )}
      </div>
      <p className="text-gray-600 leading-relaxed">{source.text}</p>
    </div>
  );
}