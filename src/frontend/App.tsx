import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { HomePage } from "./pages/HomePage";
import { MutualFundDetailPage } from "./pages/MutualFundDetailPage";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/mutualfund/:id" element={<MutualFundDetailPage />} />
        </Routes>
        <Toaster />
      </div>
    </Router>
  );
}
