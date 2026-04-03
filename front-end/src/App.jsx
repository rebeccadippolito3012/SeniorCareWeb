// ============================================================
// App.jsx — File principale dell'applicazione
// Qui definiamo tutte le "rotte" (pagine) dell'app
// React Router si occupa di mostrare la pagina giusta
// in base all'URL del browser
// ============================================================

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Benvenuto from "./pages/Benvenuto";
import Login from "./pages/Login";
import ChiSei from "./pages/ChiSei";
import RegisterUtente from "./pages/RegisterUtente";
import RegisterFornitore from "./pages/RegisterFornitore";
import HomeAnziano from "./pages/HomeAnziano";
import HomeFornitore from "./pages/HomeFornitore";
import ServiziFornitore from "./pages/ServiziFornitore";
import Servizi from "./pages/Servizi";
import TuttiServizi from "./pages/TuttiServizi";   // ← NUOVO
import ProfiloAnziano from "./pages/ProfiloAnziano";
import ProfiloFornitore from "./pages/ProfiloFornitore";

// Pagine legali
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TerminiCondizioni from "./pages/TerminiCondizioni";

// Pagine navbar
import ChiSiamo from "./pages/ChiSiamo";
import Contatti from "./pages/Contatti";

// ─────────────────────────────────────────────────────────
// COMPONENTE: ProtectedRoute
// Protegge le pagine che richiedono il login
// ─────────────────────────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  const isLoggato = sessionStorage.getItem("loggato") === "true";
  if (!isLoggato) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// ─────────────────────────────────────────────────────────
// COMPONENTE PRINCIPALE: App
// ─────────────────────────────────────────────────────────
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ── PAGINE PUBBLICHE ── */}
        <Route path="/" element={<Benvenuto />} />
        <Route path="/login" element={<Login />} />
        <Route path="/chi-sei" element={<ChiSei />} />
        <Route path="/register-utente" element={<RegisterUtente />} />
        <Route path="/register-fornitore" element={<RegisterFornitore />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/termini-condizioni" element={<TerminiCondizioni />} />
        <Route path="/chi-siamo" element={<ChiSiamo />} />
        <Route path="/contatti" element={<Contatti />} />

        {/* ── PAGINE PROTETTE ── */}

        <Route path="/home-anziano" element={<ProtectedRoute><HomeAnziano /></ProtectedRoute>} />
        <Route path="/home-fornitore" element={<ProtectedRoute><HomeFornitore /></ProtectedRoute>} />

        {/* /servizi = ricerca per testo dalla navbar (esistente) */}
        <Route path="/servizi" element={<ProtectedRoute><Servizi /></ProtectedRoute>} />

        {/* /tutti-servizi = catalogo completo con filtri e ordinamento (NUOVO) */}
        <Route path="/tutti-servizi" element={<ProtectedRoute><TuttiServizi /></ProtectedRoute>} />

        <Route path="/servizi-fornitore" element={<ProtectedRoute><ServiziFornitore /></ProtectedRoute>} />
        <Route path="/profilo-fornitore" element={<ProtectedRoute><ProfiloFornitore /></ProtectedRoute>} />
        <Route path="/profilo" element={<ProtectedRoute><ProfiloAnziano /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
