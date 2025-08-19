
import React from "react";
import "./Recu.css"; // CSS séparé

export default function RecuVente({ vente, onClose }) {
  if (!vente) return null;

  // Calcul du total
  const total = vente.produits?.reduce(
    (sum, p) => sum + p.quantite * p.prix_unit,
    0
  );

  return (
    <div className="recu-overlay">
      <div className="recu-container">
        <h2 className="recu-title">Reçu </h2>

        <div className="recu-infos">
          <p><strong>Date :</strong> {vente.date_vente}</p>
          <p><strong>Client :</strong> {vente.client_nom}</p>
        </div>

        <table className="recu-table">
          <thead>
            <tr>
              <th>Produit</th>
              <th>Qté</th>
              <th>Prix Unit.</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {vente.produits?.map((p, idx) => (
              <tr key={idx}>
                <td>{p.libelle || p.produit_nom || "Produit"}</td>
                <td>{p.quantite}</td>
                <td>{Number(p.prix_unit).toFixed(2)} €</td>
                <td>{(p.quantite * p.prix_unit).toFixed(2)} €</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan="3" style={{ textAlign: "right", fontWeight: "bold" }}>
                Montant Total :
              </td>
              <td style={{ fontWeight: "bold" }}>{total.toFixed(2)} €</td>
            </tr>
          </tfoot>
        </table>

        <div className="recu-actions">
          <button className="btn-fermer" onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
