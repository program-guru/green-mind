import NotebookPage from "@/components/Journal/NotebookPage";
import ProtectedRoute from "@/components/Layout/ProtectedRoute";

export default function Page() {
  return (
    <ProtectedRoute>
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-200 to-teal-200 dark:from-zinc-900 dark:to-zinc-800 p-6 font-[Caveat]">
        <NotebookPage />
      </main>
    </ProtectedRoute>
  );
}
