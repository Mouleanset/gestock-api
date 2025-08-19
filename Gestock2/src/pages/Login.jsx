import { useState } from "react";
import "../Login.css";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Veuillez remplir tous les champs !");
      return;
    }

    try {
      setLoading(true);
      const { data } = await loginUser({ email, password });
      console.log("Connexion OK:", data);

      // Stocker token + infos user
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      alert("Connexion réussie !");
      navigate("/dashboard"); // Redirection vers le Dashboard
    } catch (err) {
      const api = err.response?.data;
      const msg =
        api?.message ||
        (api?.errors && Object.values(api.errors).flat().join("\n")) ||
        "Erreur lors de la connexion.";
      alert(msg);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <h1>Se connecter</h1>
      <form onSubmit={handleSubmit} className="login-form">
        <input
          type="email"
          placeholder="Adresse email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Connexion..." : "Connexion"}
        </button>
        <p>
          Pas encore de compte ? <Link to="/register">S'inscrire</Link>
        </p>
      </form>
    </div>
  );
}
