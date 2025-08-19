import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import "../Dashboard.css";

export default function Dashboard() {
  // Etat
  const [categories, setCategories] = useState([]);
  const [produitsParCategorie, setProduitsParCategorie] = useState({});
  const [categorieSelectionnee, setCategorieSelectionnee] = useState(null);

  // Catégories (ajout/édition séparés)
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [newCategory, setNewCategory] = useState({ code: "", libelle: "" });
  const [editCategory, setEditCategory] = useState({ code: "", libelle: "" });

  // Produits (ajout/édition séparés)
  const [editingProductId, setEditingProductId] = useState(null);
  const [newProduct, setNewProduct] = useState({ code: "", libelle: "", prix: "" });
  const [editProduct, setEditProduct] = useState({ code: "", libelle: "", prix: "" });

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") )
  // messages d’erreur lisibles 
  const showApiError = (err, fallback = "Une erreur est survenue.") => {
  const data = err?.response?.data;
  const msg =
    data?.message ||
    (data?.errors && Object.values(data.errors).flat().join("\n")) ||
    fallback;
  alert(msg);
  console.error("API error:", err);
};

  // Charger les catégories (public)
  const chargerCategories = () => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data || []))
      .catch((err) => showApiError(err, "Erreur chargement des catégories"));
  };

  // Charger les produits de la catégorie sélectionnée
  // 👉 On appelle /produits (public) puis on filtre côté client par categorie_id
  const chargerProduits = (categorieId) => {
    if (!categorieId) return;
    api
      .get("/produits")
      .then((res) => {
        const all = Array.isArray(res.data) ? res.data : [];
        const filtres = all.filter((p) => p.categorie_id === categorieId);
        setProduitsParCategorie((prev) => ({
          ...prev,
          [categorieId]: filtres,
        }));
      })
      .catch((err) => showApiError(err, "Erreur chargement des produits"));
  };

  //  si pas connecté → login, sinon charger catégories
  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    chargerCategories();
  }, [navigate]);

  // Si on change de catégorie → recharger ses produits
  useEffect(() => {
    if (categorieSelectionnee) {
      chargerProduits(categorieSelectionnee);
    }
  }, [categorieSelectionnee]);

  // Déconnexion
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // CRUD Catégories

  const ajouterCategorie = async () => {
    const payload = {
      code: newCategory.code.trim(),
      libelle: newCategory.libelle.trim(),
    };
    if (!payload.code || !payload.libelle) {
      alert("Code et libellé sont obligatoires.");
      return;
    }

    try {
      await api.post("/categories", payload);
      setNewCategory({ code: "", libelle: "" });
      chargerCategories();
      // Si on était en train d'ajouter des produits, on rafraîchira après sélection
      if (categorieSelectionnee) chargerProduits(categorieSelectionnee);
    } catch (err) {
      showApiError(err, "Erreur lors de l'ajout de la catégorie.");
    }
  };

  const modifierCategorie = async (id) => {
    const payload = {
      code: editCategory.code.trim(),
      libelle: editCategory.libelle.trim(),
    };
    if (!payload.code || !payload.libelle) {
      alert("Code et libellé sont obligatoires.");
      return;
    }

    try {
      await api.put(`/categories/${id}`, payload);
      setEditingCategoryId(null);
      setEditCategory({ code: "", libelle: "" });
      chargerCategories();
      if (categorieSelectionnee) chargerProduits(categorieSelectionnee);
    } catch (err) {
      showApiError(err, "Erreur lors de la modification de la catégorie.");
    }
  };

  const supprimerCategorie = async (id) => {
    if (!window.confirm("Supprimer cette catégorie ?")) return;
    try {
      await api.delete(`/categories/${id}`);
      if (categorieSelectionnee === id) {
        setCategorieSelectionnee(null);
      }
      chargerCategories();
    } catch (err) {
      showApiError(err, "Erreur lors de la suppression de la catégorie.");
    }
  }

  // CRUD Produits

  const ajouterProduit = async () => {
    if (!categorieSelectionnee) {
      alert("Sélectionnez une catégorie d'abord.");
      return;
    }

    const payload = {
      code: newProduct.code.trim(),
      libelle: newProduct.libelle.trim(),
      // On force un nombre (Laravel attend numeric)
      prix: newProduct.prix === "" ? "" : Number(newProduct.prix),
      categorie_id: categorieSelectionnee,
    };

    if (!payload.code || !payload.libelle || payload.prix === "" || isNaN(payload.prix)) {
      alert("Code, libellé et un prix valide sont obligatoires.");
      return;
    }

    try {
      await api.post(`/produits`, payload);
      setNewProduct({ code: "", libelle: "", prix: "" });
      chargerProduits(categorieSelectionnee);
    } catch (err) {
      showApiError(err, "Erreur lors de l'ajout du produit.");
    }
  };

  const modifierProduit = async (id) => {
    const payload = {
      code: editProduct.code.trim(),
      libelle: editProduct.libelle.trim(),
      prix: editProduct.prix === "" ? "" : Number(editProduct.prix),
      categorie_id: categorieSelectionnee, // on garde la catégorie sélectionnée
    };

    if (!payload.code || !payload.libelle || payload.prix === "" || isNaN(payload.prix)) {
      alert("Code, libellé et un prix valide sont obligatoires.");
      return;
    }

    try {
      await api.put(`/produits/${id}`, payload);
      setEditingProductId(null);
      setEditProduct({ code: "", libelle: "", prix: "" });
      chargerProduits(categorieSelectionnee);
    } catch (err) {
      showApiError(err, "Erreur lors de la modification du produit.");
    }
  };

  const supprimerProduit = async (id) => {
    if (!window.confirm("Supprimer ce produit ?")) return;
    try {
      await api.delete(`/produits/${id}`);
      chargerProduits(categorieSelectionnee);
    } catch (err) {
      showApiError(err, "Erreur lors de la suppression du produit.");
    }
  };

  return (
    <div className="dashboard-container">
      {/* HEADER */}
      <header className="dashboard-header">
        <div className="logo">Gestock</div>
        <div className="header-right">
          <img src="https://via.placeholder.com/40" alt="Avatar" className="avatar" />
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

      {/* CONTENU */}
      <main className="main-content">
        <h1 className="page-title">Gestion des Articles</h1>

        {/* CATEGORIES */}
        <section className="table-section">
          <div className="section-header">
            <h2>Catégories</h2>
          </div>
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Libellé</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr
                  key={cat.id}
                  className={categorieSelectionnee === cat.id ? "selected" : ""}
                  onClick={() => setCategorieSelectionnee(cat.id)}
                >
                  {editingCategoryId === cat.id ? (
                    <>
                      <td>
                        <input
                          value={editCategory.code}
                          onChange={(e) =>
                            setEditCategory({ ...editCategory, code: e.target.value })
                          }
                        />
                      </td>
                      <td>
                        <input
                          value={editCategory.libelle}
                          onChange={(e) =>
                            setEditCategory({ ...editCategory, libelle: e.target.value })
                          }
                        />
                      </td>
                      <td>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            modifierCategorie(cat.id);
                          }}
                        >
                          Sauvegarder
                        </button>
                        <button className="btn-annuler"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingCategoryId(null);
                          }}
                        >
                          Annuler
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{cat.code}</td>
                      <td>{cat.libelle}</td>
                      <td>
                        <button className="btn-modifier"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingCategoryId(cat.id);
                            setEditCategory({ code: cat.code, libelle: cat.libelle });
                          }}
                        >
                          Modifier
                        </button>
                        <button className="btn-supprimer"
                          onClick={(e) => {
                            e.stopPropagation();
                            supprimerCategorie(cat.id);
                          }}
                        >
                          Supprimer
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
              {/* Ligne d'ajout */}
              <tr>
                <td>
                  <input
                    value={newCategory.code}
                    onChange={(e) => setNewCategory({ ...newCategory, code: e.target.value })}
                    placeholder="Code"
                  />
                </td>
                <td>
                  <input
                    value={newCategory.libelle}
                    onChange={(e) => setNewCategory({ ...newCategory, libelle: e.target.value })}
                    placeholder="Libellé"
                  />
                </td>
                <td>
                  <button className="btn-ajouter" onClick={ajouterCategorie}>Ajouter</button>
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* PRODUITS */}
        {categorieSelectionnee && (
          <section className="table-section">
            <div className="section-header">
              <h2>Produits</h2>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Libellé</th>
                  <th>Prix (€)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(produitsParCategorie[categorieSelectionnee] || []).map((prod) => (
                  <tr key={prod.id}>
                    {editingProductId === prod.id ? (
                      <>
                        <td>
                          <input
                            value={editProduct.code}
                            onChange={(e) =>
                              setEditProduct({ ...editProduct, code: e.target.value })
                            }
                          />
                        </td>
                        <td>
                          <input
                            value={editProduct.libelle}
                            onChange={(e) =>
                              setEditProduct({ ...editProduct, libelle: e.target.value })
                            }
                          />
                        </td>
                        <td>
                          <input
                            value={editProduct.prix}
                            onChange={(e) =>
                              setEditProduct({ ...editProduct, prix: e.target.value })
                            }
                            type="number"
                            step="0.01"
                          />
                        </td>
                        <td>
                          <button className="btn-modifier" onClick={() => modifierProduit(prod.id)}>Sauvegarder</button>
                          <button onClick={() => setEditingProductId(null)}>Annuler</button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>{prod.code}</td>
                        <td>{prod.libelle}</td>
                        <td>{prod.prix}</td>
                        <td>
                          <button className="btn-modifier"
                            onClick={() => {
                              setEditingProductId(prod.id);
                              setEditProduct({
                                code: prod.code,
                                libelle: prod.libelle,
                                prix: prod.prix,
                              });
                            }}
                          >
                            Modifier
                          </button>
                          <button  className="btn-supprimer" onClick={() => supprimerProduit(prod.id)}>Supprimer</button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
                {/* Ligne d'ajout produit */}
                <tr>
                  <td>
                    <input
                      value={newProduct.code}
                      onChange={(e) => setNewProduct({ ...newProduct, code: e.target.value })}
                      placeholder="Code"
                    />
                  </td>
                  <td>
                    <input
                      value={newProduct.libelle}
                      onChange={(e) => setNewProduct({ ...newProduct, libelle: e.target.value })}
                      placeholder="Libellé"
                    />
                  </td>
                  <td>
                    <input
                      value={newProduct.prix}
                      onChange={(e) => setNewProduct({ ...newProduct, prix: e.target.value })}
                      type="number"
                      step="0.01"
                      placeholder="Prix"
                    />
                  </td>
                  <td>
                    <button className="btn-ajouter" onClick={ajouterProduit}>Ajouter</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
        )}
        <div style={{ textAlign: "center", marginTop: "50px" }}>
          <h1>Facturations </h1>
          <button 
            className="btn-facturation"
            onClick={() => navigate("/vente")}
          >
            Ventes
          </button>
        </div>
      </main>
    </div>
    
  );
}
