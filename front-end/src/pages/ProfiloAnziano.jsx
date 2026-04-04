// ============================================================
// ProfiloAnziano.jsx — Profilo dell'utente anziano
// Aggiunto link "Le mie prenotazioni" sotto il profilo
// ============================================================

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProfiloBase from "../components/ProfiloBase";
import { getUser, updateProfilo } from "../api/authApi";

function ProfiloAnziano() {
  const navigate = useNavigate();
  const [utente, setUtente] = useState(null);
  const [modificaAttiva, setModificaAttiva] = useState(false);
  const [form, setForm] = useState({ indirizzo: "", cittaResidenza: "", telefono: "" });
  const [messaggio, setMessaggio] = useState("");
  const [errore, setErrore] = useState("");
  const [caricamento, setCaricamento] = useState(true);

  useEffect(() => {
    const caricaDati = async () => {
      try {
        const profilo = await getUser();
        setUtente(profilo);
        setForm({
          indirizzo: profilo.indirizzo || "",
          cittaResidenza: profilo.cittaResidenza || "",
          telefono: profilo.telefono || "",
        });
      } catch (err) {
        setErrore("Impossibile caricare i dati del profilo.");
        console.error(err);
      } finally {
        setCaricamento(false);
      }
    };
    caricaDati();
  }, []);

  const handleSalva = async () => {
    setMessaggio(""); setErrore("");
    try {
      await updateProfilo(form);
      setUtente((prev) => ({ ...prev, ...form }));
      setModificaAttiva(false);
      setMessaggio("✅ Profilo aggiornato con successo!");
    } catch (err) {
      setErrore("❌ Errore durante il salvataggio. Riprova.");
      console.error(err);
    }
  };

  const handleAnnulla = () => {
    setForm({
      indirizzo: utente.indirizzo || "",
      cittaResidenza: utente.cittaResidenza || "",
      telefono: utente.telefono || "",
    });
    setModificaAttiva(false);
    setMessaggio(""); setErrore("");
  };

  return (
    <div className="min-h-screen bg-[#f0f4e8] flex flex-col">
      <Navbar nomeUtente={utente?.nome} />
      <main className="flex-1 flex flex-col items-center px-4 py-16 gap-6">

        <ProfiloBase
          utente={utente}
          form={form}
          setForm={setForm}
          onSalva={handleSalva}
          onAnnulla={handleAnnulla}
          modificaAttiva={modificaAttiva}
          setModificaAttiva={setModificaAttiva}
          messaggio={messaggio}
          errore={errore}
          caricamento={caricamento}
        />

        {/* ── Link Mie Prenotazioni ── */}
        {!caricamento && utente && (
          <div
            style={{
              width: "100%", maxWidth: "700px",
              backgroundColor: "white", borderRadius: "16px",
              border: "1px solid #c8dfc8", padding: "1.5rem 2rem",
              boxSizing: "border-box",
            }}
          >
            <h2 style={{ fontSize: "1rem", fontWeight: "700", color: "#5a7a5a", margin: "0 0 1rem 0" }}>
              📋 Le mie prenotazioni
            </h2>
            <p style={{ fontSize: "0.875rem", color: "#6b7280", margin: "0 0 1rem 0" }}>
              Visualizza tutte le prenotazioni che hai effettuato, controlla lo stato e ordina per data.
            </p>
            <button
              onClick={() => navigate("/mie-prenotazioni")}
              style={{
                padding: "0.75rem 2rem", backgroundColor: "#5a7a5a", color: "white",
                border: "none", borderRadius: "999px", fontWeight: "700",
                fontSize: "0.9rem", cursor: "pointer",
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#3a6b3a"}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#5a7a5a"}
            >
              Vai alle mie prenotazioni →
            </button>
          </div>
        )}

      </main>
      <Footer />
    </div>
  );
}

export default ProfiloAnziano;
