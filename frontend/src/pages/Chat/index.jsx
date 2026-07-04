import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, FileText, Send, Loader2,
  MessageCircle, ChevronDown, Layers
} from "lucide-react";
import MessageBubble from "../../features/chat/MessageBubble";
import SourceCard from "../../features/chat/SourceCard";
import { useChat } from "../../features/chat/useChat";
import { getChatHistory } from "../../services/chat.service";
import { getDocument, getDocuments_byIds } from "../../services/document.service";

export default function ChatPage() {
  const { documentId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const docsParam = searchParams.get("docs");
  const documentIds = documentId
    ? [documentId]
    : (docsParam ? docsParam.split(",").filter(Boolean) : []);
  const isMultiDoc = documentIds.length > 1;

  const {
    messages,
    isStreaming,
    sources,
    showSources,
    setShowSources,
    sendMessage,
    loadHistory,
  } = useChat(documentIds);

  const [question, setQuestion] = useState("");
  const [documents, setDocuments] = useState([]);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (documentIds.length === 0) {
      navigate("/dashboard");
      return;
    }
    loadDocuments();
    loadChatHistory();
  }, [documentIds.join(",")]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadDocuments = async () => {
    try {
      const docs = documentIds.length === 1
        ? [await getDocument(documentIds[0])]
        : await getDocuments_byIds(documentIds);
      setDocuments(docs);
    } catch {}
  };

  const loadChatHistory = async () => {
    try {
      const history = await getChatHistory(documentIds);
      loadHistory(history);
    } catch {}
  };

  const handleSend = async () => {
    if (!question.trim() || isStreaming) return;
    const q = question.trim();
    setQuestion("");
    await sendMessage(q);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const headerTitle = isMultiDoc
    ? `${documents.length || documentIds.length} documents`
    : (documents[0]?.fileName || "Loading...");

  const headerSubtitle = isMultiDoc
    ? documents.map((d) => d.fileName).join(" · ")
    : `${documents[0]?.chunkCount || 0} chunks · ${documents[0]?.pageCount || 0} pages`;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">

      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3 h-14 sm:h-16">
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center justify-center w-9 h-9 text-gray-500 hover:bg-gray-100 hover:text-gray-800 rounded-xl transition-all duration-150 flex-shrink-0"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="w-9 h-9 bg-green-700 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
              {isMultiDoc
                ? <Layers size={16} className="text-green-200" />
                : <FileText size={16} className="text-green-200" />
              }
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="font-medium text-gray-900 truncate text-sm sm:text-base">{headerTitle}</h1>
              <p className="text-xs text-gray-400 truncate hidden sm:block">{headerSubtitle}</p>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center animate-[fadeIn_0.3s_ease-out]">
              <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center shadow-sm">
                {isMultiDoc
                  ? <Layers size={32} className="text-green-600" />
                  : <MessageCircle size={32} className="text-green-600" />
                }
              </div>
              <div>
                <p className="text-gray-700 font-medium text-lg">Ask anything</p>
                <p className="text-gray-400 text-sm mt-1">
                  {isMultiDoc
                    ? `I'll answer based on content from all ${documentIds.length} documents`
                    : "I'll answer based only on this document's content"
                  }
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 w-full max-w-lg">
                {[
                  isMultiDoc ? "What do these documents cover?" : "What is this document about?",
                  "Summarize the main points",
                  "What are the key findings?",
                  "List the important topics",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setQuestion(suggestion)}
                    className="text-left px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 hover:border-green-400 hover:bg-green-50 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-150"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <MessageBubble key={i} msg={msg} />
              ))}
              {sources.length > 0 && (
                <div className="ml-[42px] mt-1 animate-[fadeIn_0.2s_ease-out]">
                  <button
                    onClick={() => setShowSources(!showSources)}
                    className="flex items-center gap-1.5 text-xs text-green-700 font-medium hover:text-green-900 transition-colors duration-150 mb-2"
                  >
                    <FileText size={12} />
                    {sources.length} source{sources.length > 1 ? "s" : ""} used
                    <ChevronDown size={12} className={`transition-transform duration-200 ${showSources ? "rotate-180" : ""}`} />
                  </button>
                  {showSources && (
                    <div className="space-y-2 animate-[fadeIn_0.15s_ease-out]">
                      {sources.map((s, i) => (
                        <SourceCard key={i} source={s} showDocBadge={isMultiDoc} />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="bg-white border-t border-gray-200 px-4 sm:px-6 lg:px-10 py-4 shadow-[0_-1px_3px_rgba(0,0,0,0.04)]">
        <div className="max-w-3xl mx-auto flex items-end gap-2 bg-gray-50 border border-gray-200 rounded-3xl px-3 py-2 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-100 focus-within:bg-white transition-all duration-150">
          <textarea
            ref={textareaRef}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isMultiDoc ? "Ask a question across these documents" : "Ask a question about your document"}
            rows={1}
            className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 resize-none focus:outline-none py-2 px-2"
            style={{ maxHeight: "120px" }}
          />
          <button
            onClick={handleSend}
            disabled={isStreaming || !question.trim()}
            className="flex items-center justify-center w-9 h-9 bg-green-700 text-white rounded-xl hover:bg-green-800 hover:shadow-md transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            {isStreaming
              ? <Loader2 size={16} className="animate-spin" />
              : <Send size={16} />
            }
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-2">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}