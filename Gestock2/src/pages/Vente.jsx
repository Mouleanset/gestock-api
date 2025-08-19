import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import RecuVente from "../RecuVente"; // Le composant du reçu

export default function Ventes() {
  const navigate = useNavigate();

  // Utilisateur
  const [user, setUser] = useState(null);

  // Produits (pour le sélecteur)
  const [produits, setProduits] = useState([]);

  // Liste des ventes
  const [ventes, setVentes] = useState([]);

  // Formulaire Vente
  const [dateVente, setDateVente] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [clientNom, setClientNom] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [statut, setStatut] = useState("en_attente");

  // Lignes produits
  const [lignes, setLignes] = useState([
    { produit_id: "", quantite: 1, prix_unit: "" },
  ]);

  // --- Gestion du Reçu ---
  const [selectedVente, setSelectedVente] = useState(null);

  // Helpers
  const showApiError = (err, fallback = "Une erreur est survenue.") => {
    const data = err?.response?.data;
    const msg =
      data?.message ||
      (data?.errors && Object.values(data.errors).flat().join("\n")) ||
      fallback;
    alert(msg);
    console.error("API error:", err);
  };

  // Chargement user + données
  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (!saved) {
      navigate("/login");
      return;
    }
    setUser(JSON.parse(saved));
  }, [navigate]);

  useEffect(() => {
    if (!user) return;
    chargerProduits();
    chargerVentes();
  }, [user]);

  const chargerProduits = async () => {
    try {
      const res = await api.get("/produits");
      setProduits(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      showApiError(err, "Erreur lors du chargement des produits.");
    }
  };

  const chargerVentes = async () => {
    try {
      const res = await api.get("/ventes");
      setVentes(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      showApiError(err, "Erreur lors du chargement des ventes.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Gestion des lignes
  const ajouterLigne = () => {
    setLignes((ls) => [...ls, { produit_id: "", quantite: 1, prix_unit: "" }]);
  };

  const supprimerLigne = (index) => {
    setLignes((ls) => ls.filter((_, i) => i !== index));
  };

  const changeLigne = (index, patch) => {
    setLignes((ls) =>
      ls.map((l, i) => (i === index ? { ...l, ...patch } : l))
    );
  };

  const onSelectProduit = (index, produit_id) => {
    const p = produits.find((x) => String(x.id) === String(produit_id));
    const prix = p ? Number(p.prix) : "";
    changeLigne(index, { produit_id, prix_unit: prix });
  };

  const totalLigne = (l) =>
    Number(l.quantite || 0) * Number(l.prix_unit || 0);

  const totalVente = lignes.reduce((acc, l) => acc + totalLigne(l), 0);

  // Enregistrement vente
  const enregistrerVente = async () => {
    if (!dateVente) return alert("La date de vente est obligatoire.");
    if (!clientNom.trim()) return alert("Le nom du client est obligatoire.");
    if (!["paye", "en_attente", "annule"].includes(statut))
      return alert("Statut invalide.");
    if (lignes.length === 0) return alert("Ajoutez au moins une ligne produit.");

    const produitsPayload = [];
    for (const l of lignes) {
      if (!l.produit_id) return alert("Chaque ligne doit avoir un produit.");
      const qte = Number(l.quantite);
      const prix = Number(l.prix_unit);
      if (!Number.isFinite(qte) || qte < 1)
        return alert("Quantité invalide (>=1).");
      if (!Number.isFinite(prix) || prix < 0)
        return alert("Prix unitaire invalide (>=0).");
      produitsPayload.push({
        produit_id: Number(l.produit_id),
        quantite: qte,
        prix_unit: prix,
      });
    }

    const payload = {
      date_vente: dateVente,
      client_nom: clientNom.trim(),
      client_contact: clientContact.trim() || null,
      statut,
      produits: produitsPayload,
    };

    try {
      const res = await api.post("/ventes", payload);
      await chargerVentes();
      setDateVente(new Date().toISOString().slice(0, 10));
      setClientNom("");
      setClientContact("");
      setStatut("en_attente");
      setLignes([{ produit_id: "", quantite: 1, prix_unit: "" }]);
      alert("Vente enregistrée !");
    } catch (err) {
      showApiError(err, "Échec de l'enregistrement de la vente.");
    }
  };

  // Mise à jour du statut
  const changerStatut = async (venteId, nouveauStatut) => {
    try {
      const res = await api.put(`/ventes/${venteId}`, { statut: nouveauStatut });
      setVentes((prev) => prev.map((v) => (v.id === venteId ? res.data : v)));
    } catch (err) {
      showApiError(err, "Échec de la mise à jour du statut.");
    }
  };

  // Afficher reçu d'une vente
 const afficherRecu = async (venteId) => {
  try {
    console.log("Chargement reçu pour vente ID:", venteId);
    const res = await api.get(`/ventes/${venteId}/recu`);
    console.log("Reçu récupéré :", res.data); 
    setSelectedVente(res.data); 
  } catch (err) {
    console.error("Erreur API:", err.response || err.message);
    alert("Impossible de charger le reçu");
  }
};




  return (
    <div>
      {/* HEADER */}
      <header className="dashboard-header">
        <div
          className="logo"
          style={{ cursor: "pointer" }}
          onClick={() => navigate("/dashboard")}
        >
          Gestock
        </div>
        <div className="header-right">
          <img
            src="https://via.placeholder.com/40"
            alt="Avatar"
            className="avatar"
          />
          {user && (
            <span>
              {user.nom} {user.prenom} ({user.username})
            </span>
          )}
          <button className="logout-btn" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </header>

      <main className="main-content">
        <h1 className="page-title">Ventes</h1>

        {/* FORMULAIRE EN-TÊTE */}
        <div
          className="ventes-form"
          style={{
            display: "grid",
            gap: 12,
            gridTemplateColumns: "repeat(4, minmax(180px, 1fr))",
            alignItems: "end",
            marginBottom: 16,
          }}
        >
          <div>
            <label>Date de vente</label>
            <input
              type="date"
              value={dateVente}
              onChange={(e) => setDateVente(e.target.value)}
            />
          </div>
          <div>
            <label>Client (nom)*</label>
            <input
              type="text"
              value={clientNom}
              onChange={(e) => setClientNom(e.target.value)}
              placeholder="Ex: Dupont Jean"
            />
          </div>
          <div>
            <label>Contact (optionnel)</label>
            <input
              type="text"
              value={clientContact}
              onChange={(e) => setClientContact(e.target.value)}
              placeholder="Téléphone / Email"
            />
          </div>
          <div>
            <label>Statut</label>
            <select value={statut} onChange={(e) => setStatut(e.target.value)}>
              <option value="en_attente">En attente</option>
              <option value="paye">Payé</option>
              <option value="annule">Annulé</option>
            </select>
          </div>
        </div>

        {/* LIGNES PRODUITS */}
        <table className="ventes-table">
          <thead>
            <tr>
              <th style={{ width: 320 }}>Produit</th>
              <th>Quantité</th>
              <th>Prix unitaire (€)</th>
              <th>Total (€)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l, idx) => (
              <tr key={idx}>
                <td>
                  <select
                    value={l.produit_id}
                    onChange={(e) => onSelectProduit(idx, e.target.value)}
                  >
                    <option value="">-- Choisir un produit --</option>
                    {produits.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} — {p.libelle}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    type="number"
                    min={1}
                    value={l.quantite}
                    onChange={(e) =>
                      changeLigne(idx, { quantite: e.target.value })
                    }
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={l.prix_unit}
                    onChange={(e) =>
                      changeLigne(idx, { prix_unit: e.target.value })
                    }
                  />
                </td>
                <td>{totalLigne(l).toFixed(2)}</td>
                <td>
                  <button
                    className="btn-supprimer"
                    onClick={() => supprimerLigne(idx)}
                    disabled={lignes.length === 1}
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
            <tr>
              <td colSpan={5}>
                <button className="btn-ajouter" onClick={ajouterLigne}>
                  + Ajouter une ligne
                </button>
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} style={{ textAlign: "right", fontWeight: 600 }}>
                TOTAL
              </td>
              <td style={{ fontWeight: 600 }}>{totalVente.toFixed(2)}</td>
              <td>
                <button className="btn-ajouter" onClick={enregistrerVente}>
                  Enregistrer la vente
                </button>
              </td>
            </tr>
          </tfoot>
        </table>

        {/* LISTE DES VENTES */}
        <h2 style={{ marginTop: 24 }}>Historique des ventes</h2>
        <table className="ventes-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Date</th>
              <th>Client</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {ventes.map((v) => (
              <tr key={v.id}>
                <td>{v.id}</td>
                <td>{v.date_vente}</td>
                <td>{v.client_nom}</td>
                <td>{v.statut}</td>
                <td>
                  <button className="btn-affi" onClick={() => afficherRecu(v.id)}>
                    Afficher reçu
                  </button>
                  <select
                    value={v.statut}
                    onChange={(e) => changerStatut(v.id, e.target.value)}
                  >
                    <option value="en_attente">En attente</option>
                    <option value="paye">Payé</option>
                    <option value="annule">Annulé</option>
                  </select>
                </td>
              </tr>
            ))}
            {ventes.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>
                  Aucune vente enregistrée
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </main>

      {/* MODAL RECU */}
      {selectedVente && (
        <RecuVente vente={selectedVente} onClose={() => setSelectedVente(null)} />
      )}
    </div>
  );
}

