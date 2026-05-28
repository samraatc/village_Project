import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider as ReduxProvider } from "react-redux";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "react-hot-toast";

import { store } from "@/store";
import { AppRoutes } from "@/routes/AppRoutes";
import { useTheme } from "@/hooks/useTheme";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function ThemeBoot({ children }: { children: React.ReactNode }) {
  useTheme();
  return <>{children}</>;
}

export default function App() {
  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        <HelmetProvider>
          <BrowserRouter>
            <ThemeBoot>
              <AppRoutes />
              <Toaster
                position="top-right"
                toastOptions={{
                  style: {
                    background: "#fdfaf4",
                    color: "#2c1f17",
                    border: "1px solid #f3e4bf",
                    boxShadow: "0 4px 24px -8px rgba(76, 47, 30, 0.18)",
                    borderRadius: "12px",
                  },
                  success: { iconTheme: { primary: "#5a8350", secondary: "#fdfaf4" } },
                  error: { iconTheme: { primary: "#dc2626", secondary: "#fdfaf4" } },
                }}
              />
            </ThemeBoot>
          </BrowserRouter>
        </HelmetProvider>
      </QueryClientProvider>
    </ReduxProvider>
  );
}
