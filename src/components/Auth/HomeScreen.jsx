import React, { useState } from "react";
import "./homeScreen.css"; 
import { supabase } from "../../supabase"; 

export default function HomeScreen({ onLoginSuccess }) {
  const [view, setView] = useState("MENU"); // MENU, LOGIN, REGISTER
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState(""); // Novo estado para o nome
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const changeView = (v) => {
    setError("");
    setEmail("");
    setPassword("");
    setUsername("");
    setView(v);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (view === "LOGIN") {
        // Lógica de Login
        const { error: loginErr } = await supabase.auth.signInWithPassword({ email, password });
        if (loginErr) throw loginErr;
        if (onLoginSuccess) onLoginSuccess();
        
      } else {
        // Lógica de Cadastro Completo
        const { data, error: signUpErr } = await supabase.auth.signUp({ email, password });
        if (signUpErr) throw signUpErr;

        if (data?.user) {
          // Após criar a conta, atualiza o nome no perfil (criado pelo Trigger do banco)
          const { error: updateErr } = await supabase
            .from('profiles')
            .update({ username: username })
            .eq('id', data.user.id);

          if (updateErr) throw updateErr;
          
          // Sucesso! Entra no sistema
          if (onLoginSuccess) onLoginSuccess();
        }
      }
    } catch (err) {
      setError(traduzirErro(err.message));
    } finally {
      setLoading(false);
    }
  };

  const traduzirErro = (msg) => {
    if (msg.includes("Invalid login")) return "Email ou senha incorretos.";
    if (msg.includes("already registered")) return "Este email já está em uso.";
    if (msg.includes("6 characters")) return "A senha deve ter pelo menos 6 caracteres.";
    return "Erro: " + msg;
  };

  return (
    <div className="start-container">
      <div className="header-section">
        <h1 className="main-title">Vareo</h1>
        <p className="version-tag">Sistema PDV</p>
      </div>

      {/* MENU INICIAL */}
      {view === "MENU" && (
        <div className="menu-box fade-in">
          <p className="welcome-text">Bem-vindo! Como deseja acessar?</p>
          <div className="start-buttons">
            <button className="start-btn primary" onClick={() => changeView("LOGIN")}>Entrar</button>
            <button className="start-btn secondary" onClick={() => changeView("REGISTER")}>Criar Conta</button>
          </div>
        </div>
      )}

      {/* TELA ÚNICA DE LOGIN OU CADASTRO */}
      {(view === "LOGIN" || view === "REGISTER") && (
        <div className="form-box fade-in">
          <h2 className="form-title">{view === "LOGIN" ? "Acessar" : "Cadastrar"}</h2>
          <form onSubmit={handleAuth}>
            
            {/* Campo de Nome (Apenas no Cadastro) aparece em cima do Email */}
            {view === "REGISTER" && (
              <div className="input-group">
                <label>Nome de Usuário</label>
                <input 
                  type="text" 
                  value={username} 
                  onChange={e => setUsername(e.target.value)} 
                  placeholder="Seu nome completo"
                  required 
                  autoFocus 
                />
              </div>
            )}

            <div className="input-group">
              <label>Email</label>
              <input 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                placeholder="exemplo@gmail.com"
                required 
              />
            </div>

            <div className="input-group">
              <label>Senha</label>
              <input 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                placeholder="••••••"
                required 
              />
            </div>

            {error && <div className="error-msg" style={{color: 'red', marginBottom: 10}}>{error}</div>}

            <button type="submit" className="start-btn primary" disabled={loading}>
              {loading ? "Processando..." : (view === "LOGIN" ? "Entrar" : "Finalizar Cadastro")}
            </button>
          </form>
          <button className="back-btn" onClick={() => changeView("MENU")}>← Voltar</button>
        </div>
      )}
    </div>
  );
}