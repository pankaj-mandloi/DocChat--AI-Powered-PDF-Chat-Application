import api from "./api";

export const uploadDocument = async (file) => {
  const formData = new FormData();
  formData.append("pdf", file);
  const response = await api.post("/documents/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const getDocuments = async () => {
  const response = await api.get("/documents");
  return response.data.documents;
};

export const getDocument = async (id) => {
  const response = await api.get(`/documents/${id}`);
  return response.data.document;
};

// Fetches multiple documents in parallel — used by the multi-document chat page.
export const getDocuments_byIds = async (ids) => {
  const results = await Promise.all(ids.map((id) => getDocument(id)));
  return results;
};

export const deleteDocument = async (id) => {
  const response = await api.delete(`/documents/${id}`);
  return response.data;
};