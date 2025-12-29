import React, { useState } from "react";
import { supabase } from "../../supabase"; 
import "./OperatorsAuth.css";

export default function OperatorsAuth({ onAuthorized, onClose }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const checkPassword = async () => {
    // Evita chamadas múltiplas se já estiver carregando
    if (loading) return; 

    setLoading(true);
    setError("");
    
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        setLoading(false);
        return;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('master_key')
        .eq('id', user.id) 
        .single();

      if (error) throw error;

      if (data && data.master_key === password) {
        onAuthorized(); 
      } else {
        setError("Senha incorreta.");
      }
    } catch (err) {
      console.error(err);
      setError("Erro ao verificar senha ou conexão falhou.");
    }
    setLoading(false);
  };

  // Função para lidar com o Enter
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      checkPassword();
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-box">
        <span className="auth-icon">🔒</span>
        <h2 className="auth-title">Acesso Restrito</h2>
        <p className="auth-desc">Autorização necessária do responsável.</p>

        <input
          className="auth-input"
          type="password"
          placeholder="Senha Mestra"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={handleKeyDown} /* 👈 Adicionado aqui */
          autoFocus
        />

        {error && <p style={{ color: "red", marginTop: "10px", fontSize: "14px" }}>{error}</p>}

        <button className="btn-auth" onClick={checkPassword} disabled={loading}>
          {loading ? "Verificando..." : "Liberar Acesso"}
        </button>

        <button className="btn-cancel" onClick={onClose}>
          Cancelar e Voltar
        </button>
      </div>
    </div>
  );
}