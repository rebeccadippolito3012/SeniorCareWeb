// ============================================================
// App.jsx — File principale dell'applicazione
// Qui definiamo tutte le "rotte" (pagine) dell'app
// React Router si occupa di mostrare la pagina giusta
// in base all'URL del browser
// ============================================================

// Importiamo i componenti necessari da react-router-dom
// BrowserRouter = avvolge tutta l'app e abilita il routing
// Routes = contenitore di tutte le rotte
// Route = singola rotta (URL → componente da mostrare)
// Navigate = reindirizza automaticamente a un altro URL
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Importiamo tutte le pagine che abbiamo creato
import Benvenuto from "./pages/Benvenuto";
import Login from "./pages/Login";
import ChiSei from "./pages/ChiSei";
import RegisterUtente from "./pages/RegisterUtente";
import RegisterFornitore from "./pages/RegisterFornitore";
import HomeAnziano from "./pages/HomeAnziano";
import HomeFornitore from "./pages/HomeFornitore";
import ProfiloAnziano from "./pages/ProfiloAnziano";

// Pagine legali — accessibili dal footer senza bisogno di login
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TerminiCondizioni from "./pages/TerminiCondizioni";

// Pagine accessibili dalla navbar
import ChiSiamo from "./pages/ChiSiamo";
import Contatti from "./pages/Contatti";

// ─────────────────────────────────────────────────────────
// COMPONENTE: ProtectedRoute
// Protegge le pagine che richiedono il login
// Se l'utente NON è loggato, lo manda alla pagina di login
// Se è loggato, mostra la pagina richiesta
// ─────────────────────────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  // Controlliamo se esiste il flag "loggato" nel sessionStorage
  // sessionStorage si svuota quando l'utente chiude il browser
  const isLoggato = sessionStorage.getItem("loggato") === "true";

  // Se NON è loggato, lo reindirizziamo al login
  if (!isLoggato) {
    return <Navigate to="/login" replace />;
  }

  // Se è loggato, mostriamo la pagina richiesta (children)
  return children;
};

// ─────────────────────────────────────────────────────────
// COMPONENTE PRINCIPALE: App
// Definisce tutte le rotte dell'applicazione
// ─────────────────────────────────────────────────────────
function App() {
  return (
    // BrowserRouter abilita la navigazione senza ricaricare la pagina
    <BrowserRouter>
      {/* Routes contiene tutte le rotte — mostra solo quella attiva */}
      <Routes>

        {/* ── PAGINE PUBBLICHE (accessibili senza login) ── */}

        {/* Pagina 1: Benvenuto — è la home, si apre su "/" */}
        <Route path="/" element={<Benvenuto />} />

        {/* Pagina 2: Login — form con email e password */}
        <Route path="/login" element={<Login />} />

        {/* Pagina 3: Chi sei? — scelta tra Utente e Fornitore */}
        <Route path="/chi-sei" element={<ChiSei />} />

        {/* Pagina 4: Registrazione Utente Anziano */}
        <Route path="/register-utente" element={<RegisterUtente />} />

        {/* Pagina 5: Registrazione Fornitore di Servizi */}
        <Route path="/register-fornitore" element={<RegisterFornitore />} />

        {/* Pagina 6: Privacy & Policy — raggiungibile dal footer */}
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />

        {/* Pagina 7: Termini & Condizioni — raggiungibile dal footer */}
        <Route path="/termini-condizioni" element={<TerminiCondizioni />} />

        {/* Pagina 8: Chi Siamo — raggiungibile dalla navbar */}
        <Route path="/chi-siamo" element={<ChiSiamo />} />

        {/* Pagina 9: Contatti — raggiungibile dalla navbar */}
        <Route path="/contatti" element={<Contatti />} />

        {/* ── PAGINE PROTETTE (solo se loggato) ── */}

        {/* Homepage dell'anziano — visibile solo se loggato */}
        <Route
          path="/home-anziano"
          element={
            <ProtectedRoute>
              <HomeAnziano />
            </ProtectedRoute>
          }
        />

        {/* Homepage del fornitore — visibile solo se loggato */}
        <Route
          path="/home-fornitore"
          element={
            <ProtectedRoute>
              <HomeFornitore />
            </ProtectedRoute>
          }
        />

        {/* Profilo utente anziano — visibile solo se loggato */}
        <Route
          path="/profilo"
          element={
            <ProtectedRoute>
              <ProfiloAnziano />
            </ProtectedRoute>
          }
        />

        {/* Rotta di fallback — se l'URL non esiste, torna alla home */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

// Esportiamo App così main.jsx può usarlo
export default App;
