import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getDocuments, uploadDocument, deleteDocument } from "../../services/document.service";
import { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";

export const useDocuments = () => {
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const prevStatusRef = useRef({});

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ["documents"],
    queryFn: getDocuments,

    // React Query built-in polling — sirf tab jab processing document ho
    // false return karne pe polling automatically band ho jaati hai
    refetchInterval: (query) => {
      const data = query.state.data;
      const hasProcessing = data?.some((d) => d.status === "processing");
      return hasProcessing ? 3000 : false;
    },
  });

  // Detect processing → ready/failed transition aur toast dikhao
  useEffect(() => {
    if (!documents.length) return;

    documents.forEach((doc) => {
      const prevStatus = prevStatusRef.current[doc._id];
      if (prevStatus === "processing" && doc.status === "ready") {
        toast.success(`"${doc.fileName}" is ready to chat!`);
      }
      if (prevStatus === "processing" && doc.status === "failed") {
        toast.error(`"${doc.fileName}" processing failed.`);
      }
      prevStatusRef.current[doc._id] = doc.status;
    });
  }, [documents]);

  const deleteMutation = useMutation({
    mutationFn: deleteDocument,
    onSuccess: () => {
      queryClient.invalidateQueries(["documents"]);
      toast.success("Document deleted");
    },
    onError: () => {
      toast.error("Failed to delete document");
    },
  });

  const handleUpload = async (file) => {
    setUploading(true);
    setUploadError("");
    try {
      await uploadDocument(file);
      queryClient.invalidateQueries(["documents"]);
      toast.success("PDF uploaded — processing started");
    } catch (err) {
      const msg = err.response?.data?.message || "Upload failed";
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  return {
    documents,
    isLoading,
    uploading,
    uploadError,
    handleUpload,
    handleDelete: deleteMutation.mutate,
  };
};