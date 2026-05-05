// ============================================================
// App.jsx — File principale dell'applicazione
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
import TuttiServizi from "./pages/TuttiServizi";
import ProfiloAnziano from "./pages/ProfiloAnziano";
import ProfiloFornitore from "./pages/ProfiloFornitore";
import MiePrenotazioniAnziano from "./pages/MiePrenotazioniAnziano";
import MiePrenotazioniFornitore from "./pages/MiePrenotazioniFornitore";


import PrivacyPolicy from "./pages/PrivacyPolicy";
import TerminiCondizioni from "./pages/TerminiCondizioni";

import ChiSiamo from "./pages/ChiSiamo";
import Contatti from "./pages/Contatti";

// ─────────────────────────────────────────────────────────
// ProtectedRoute — protegge le pagine che richiedono login
// ─────────────────────────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  const isLoggato = sessionStorage.getItem("loggato") === "true";
  if (!isLoggato) return <Navigate to="/login" replace />;
  return children; // ad esempio la home anziano ecc...
};

// ─────────────────────────────────────────────────────────
// App — componente principale con tutte le rotte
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

        {/* ── PAGINE PROTETTE — ANZIANO ── */}
        <Route path="/home-anziano"       element={<ProtectedRoute><HomeAnziano /></ProtectedRoute>} />
        <Route path="/servizi"            element={<ProtectedRoute><Servizi /></ProtectedRoute>} />
        <Route path="/tutti-servizi"      element={<ProtectedRoute><TuttiServizi /></ProtectedRoute>} />
        <Route path="/profilo"            element={<ProtectedRoute><ProfiloAnziano /></ProtectedRoute>} />

        {/* /mie-prenotazioni — lista prenotazioni effettuate dall'anziano */}
        <Route path="/mie-prenotazioni"   element={<ProtectedRoute><MiePrenotazioniAnziano /></ProtectedRoute>} />

        {/* ── PAGINE PROTETTE — FORNITORE ── */}
        <Route path="/home-fornitore"        element={<ProtectedRoute><HomeFornitore /></ProtectedRoute>} />
        <Route path="/servizi-fornitore"     element={<ProtectedRoute><ServiziFornitore /></ProtectedRoute>} />
        <Route path="/profilo-fornitore"     element={<ProtectedRoute><ProfiloFornitore /></ProtectedRoute>} />

        {/* /prenotazioni-fornitore — lista prenotazioni ricevute dal fornitore */}
        <Route path="/prenotazioni-fornitore" element={<ProtectedRoute><MiePrenotazioniFornitore /></ProtectedRoute>} />

        {/* Fallback */} //per i percorsi non definiti, reindirizza alla home
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
