import { Loader2, MessageCircle, BookOpen } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function MessageBubble({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} gap-2.5 animate-[fadeIn_0.2s_ease-out]`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-green-700 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
          <BookOpen size={14} className="text-green-200" />
        </div>
      )}
      <div className={`max-w-[75%] sm:max-w-[65%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm
        ${isUser
          ? "bg-green-700 text-green-50 rounded-br-md"
          : "bg-white text-gray-800 border border-gray-100 rounded-bl-md"
        }`}>
        {msg.content ? (
          <div className="prose prose-sm max-w-none [&>*]:my-1 [&_strong]:font-medium [&_ul]:list-disc [&_ul]:pl-4 [&_p]:leading-relaxed">
            <ReactMarkdown>{msg.content}</ReactMarkdown>
          </div>
        ) : (
          <span className="flex items-center gap-2 text-gray-400">
            <Loader2 size={14} className="animate-spin" /> Thinking
          </span>
        )}
      </div>
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0 mt-0.5">
          <MessageCircle size={14} className="text-gray-500" />
        </div>
      )}
    </div>
  );
}