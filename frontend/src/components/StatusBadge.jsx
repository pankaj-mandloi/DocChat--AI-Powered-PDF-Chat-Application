import { CheckCircle, Clock, XCircle } from "lucide-react";

export default function StatusBadge({ status }) {
  const config = {
    ready:      { icon: <CheckCircle size={12} />, label: "Ready",      cls: "bg-green-100 text-green-700" },
    processing: { icon: <Clock size={12} />,       label: "Processing", cls: "bg-yellow-100 text-yellow-700" },
    failed:     { icon: <XCircle size={12} />,     label: "Failed",     cls: "bg-red-100 text-red-700" },
  };
  const c = config[status] || config.failed;
  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${c.cls}`}>
      {c.icon} {c.label}
    </span>
  );
}