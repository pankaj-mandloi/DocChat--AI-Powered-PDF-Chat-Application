import { useState } from "react";
import { streamChat } from "../../services/chat.service";
import toast from "react-hot-toast";

export const useChat = (documentIds) => {
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sources, setSources] = useState([]);
  const [showSources, setShowSources] = useState(false);

  const sendMessage = async (question) => {
    if (!question.trim() || isStreaming) return;

    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setIsStreaming(true);
    setSources([]);
    setShowSources(false);

    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    await streamChat(
      question,
      documentIds,
      // onToken
      (token) => {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: updated[updated.length - 1].content + token,
          };
          return updated;
        });
      },
      // onDone
      (receivedSources) => {
        setSources(receivedSources);
        setIsStreaming(false);
      },
      // onError
      (error) => {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: "Sorry, something went wrong. Please try again.",
          };
          return updated;
        });
        setIsStreaming(false);
        toast.error(error || "Something went wrong. Please try again.");
      }
    );
  };

  const loadHistory = (history) => {
    setMessages(history);
  };

  return {
    messages,
    isStreaming,
    sources,
    showSources,
    setShowSources,
    sendMessage,
    loadHistory,
  };
};