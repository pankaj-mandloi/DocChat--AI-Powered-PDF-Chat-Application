import { Upload, Loader2 } from "lucide-react";
import { useRef } from "react";

export default function UploadZone({ uploading, onUpload }) {
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    onUpload(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <label className={`flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-xl font-medium text-sm cursor-pointer transition-all duration-150 shadow-sm w-full sm:w-fit
      ${uploading
        ? "bg-green-400 text-white cursor-not-allowed"
        : "bg-green-600 text-white hover:bg-green-700 hover:shadow-md hover:-translate-y-0.5"
      }`}>
      {uploading
        ? <><Loader2 size={16} className="animate-spin" /> Uploading...</>
        : <><Upload size={16} /> Upload PDF</>
      }
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        className="hidden"
        onChange={handleChange}
        disabled={uploading}
      />
    </label>
  );
}