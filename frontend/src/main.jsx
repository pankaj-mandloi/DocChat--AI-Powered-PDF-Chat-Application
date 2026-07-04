import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import "./index.css";
import App from "./App.jsx";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 5,
    },
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: "12px",
              fontSize: "13px",
              fontFamily: "inherit",
            },
            success: {
              style: {
                background: "#F0FDF4",
                color: "#166534",
                border: "1px solid #BBF7D0",
              },
              iconTheme: {
                primary: "#16a34a",
                secondary: "#F0FDF4",
              },
            },
            error: {
              style: {
                background: "#FEF2F2",
                color: "#991B1B",
                border: "1px solid #FECACA",
              },
              iconTheme: {
                primary: "#dc2626",
                secondary: "#FEF2F2",
              },
            },
          }}
        />
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>
);