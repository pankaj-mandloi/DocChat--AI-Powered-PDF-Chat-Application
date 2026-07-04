import { API_URL } from "../utils/constants";

// documentIds can be a single string or an array — backend accepts both keys,
// we always send `documentIds` from the frontend now.
export const streamChat = async (question, documentIds, onToken, onDone, onError) => {
  const token = localStorage.getItem("token");
  const ids = Array.isArray(documentIds) ? documentIds : [documentIds];

  try {
    const response = await fetch(`${API_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ question, documentIds: ids }),
    });

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      const lines = decoder.decode(value).split("\n");
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        try {
          const evt = JSON.parse(line.slice(6));
          if (evt.type === "text") onToken(evt.content);
          if (evt.type === "done") onDone(evt.sources);
          if (evt.type === "error") onError(evt.message);
        } catch {}
      }
    }
  } catch (error) {
    onError(error.message);
  }
};

// docIds can be a single string or an array — joined into the URL as comma-separated
export const getChatHistory = async (docIds) => {
  const token = localStorage.getItem("token");
  const ids = Array.isArray(docIds) ? docIds.join(",") : docIds;
  const response = await fetch(`${API_URL}/chat/history/${ids}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  return data.messages;
};