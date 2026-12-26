import { Routes, Route } from "react-router-dom";
import AppShell from "@/components/AppShell";
import RequireAuth from "@/components/RequireAuth";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import CurrentAffairs from "@/pages/CurrentAffairs";
import PyqPractice from "@/pages/PyqPractice";
import TestSeries from "@/pages/TestSeries";
import TestTake from "@/pages/TestTake";
import MainsEvaluator from "@/pages/MainsEvaluator";
import AiExaminer from "@/pages/AiExaminer";
import Mentor from "@/pages/Mentor";

// One <Route> per page in src/pages; BrowserRouter already wraps this in main.tsx.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <AppShell>
            <RequireAuth>
              <Dashboard />
            </RequireAuth>
          </AppShell>
        }
      />
      <Route path="/current-affairs" element={<AppShell><CurrentAffairs /></AppShell>} />
      <Route path="/pyq-practice" element={<AppShell><PyqPractice /></AppShell>} />
      <Route path="/test-series" element={<AppShell><TestSeries /></AppShell>} />
      <Route path="/test-series/:testId" element={<AppShell><TestTake /></AppShell>} />
      <Route path="/mains-evaluator" element={<AppShell><MainsEvaluator /></AppShell>} />
      <Route path="/ai-examiner" element={<AppShell><AiExaminer /></AppShell>} />
      <Route path="/ai-mentor" element={<AppShell><Mentor /></AppShell>} />
      <Route path="*" element={<AppShell><div /></AppShell>} />
    </Routes>
  );
}
