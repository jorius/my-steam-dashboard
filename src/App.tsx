import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NavBar } from "./components/NavBar";
import { Container } from "./components/Container";
import { AuthGate } from "./features/auth/AuthGate";
import { useUserStore } from "./stores/user-store";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15 * 60 * 1000, // 15 minutes
      retry: 1,
    },
  },
});

// Placeholder pages — will be replaced in later tasks
function LibraryPage() {
  return <div className="py-8 font-heading text-xl">Library</div>;
}
function FamilyPage() {
  return <div className="py-8 font-heading text-xl">Family</div>;
}
function FavoritesPage() {
  return <div className="py-8 font-heading text-xl">Favorites</div>;
}
function AchievementsPage() {
  return <div className="py-8 font-heading text-xl">Achievements</div>;
}
function SettingsPage() {
  return <div className="py-8 font-heading text-xl">Settings</div>;
}

function ThemeSync() {
  const theme = useUserStore((s) => s.theme);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeSync />
        <AuthGate>
          <div className="min-h-screen bg-nothing-bg text-nothing-text-primary">
            <NavBar />
            <Container>
              <Routes>
                <Route path="/" element={<LibraryPage />} />
                <Route path="/family" element={<FamilyPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/game/:appId" element={<AchievementsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Routes>
            </Container>
          </div>
        </AuthGate>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
