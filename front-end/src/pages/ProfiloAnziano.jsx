// ============================================================
// ProfiloAnziano.jsx — Profilo dell'utente anziano
// Usa il componente ProfiloBase senza campi extra
// API: GET /api/Utente/GetUser
// API: PUT /api/Utente/UpdateProfilo
// ============================================================

import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProfiloBase from "../components/ProfiloBase";
import { getUser, updateProfilo } from "../api/authApi";

function ProfiloAnziano() {

  const [utente, setUtente] = useState(null);
  const [modificaAttiva, setModificaAttiva] = useState(false);
  const [form, setForm] = useState({ indirizzo: "", cittaResidenza: "", telefono: "" });
  const [messaggio, setMessaggio] = useState("");
  const [errore, setErrore] = useState("");
  const [caricamento, setCaricamento] = useState(true);

  // ── Carica dati utente anziano all'avvio ──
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

  // ── Salva le modifiche tramite PUT /api/Utente/UpdateProfilo ──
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

  // ── Annulla e ripristina i valori originali ──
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
      <main className="flex-1 flex justify-center px-4 py-16">
        {/* ProfiloBase senza campiExtra — l'anziano non ha campi aggiuntivi */}
        <ProfiloBase
          titolo="👤 Profilo Anziano"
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
      </main>
      <Footer />
    </div>
  );
}

export default ProfiloAnziano;
