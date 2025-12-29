import React, { useState } from 'react';
import { auth } from '../../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import './authScreen.css'; // Vamos criar o CSS abaixo

export default function AuthScreen({ onLoginSuccess }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (isRegistering) {
        // Criar conta
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        // Logar
        await signInWithEmailAndPassword(auth, email, password);
      }
      // O App.jsx vai perceber a mudança de estado automaticamente,
      // mas podemos chamar a função de sucesso só pra garantir animações
      if(onLoginSuccess) onLoginSuccess();
      
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/invalid-credential') setError("Senha ou email incorretos.");
      else if (err.code === 'auth/email-already-in-use') setError("Este email já está em uso.");
      else if (err.code === 'auth/weak-password') setError("A senha deve ter pelo menos 6 caracteres.");
      else setError("Ocorreu um erro. Tente novamente.");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Vareo</h1>
        <p className="auth-subtitle">
          {isRegistering ? "Crie sua conta para começar" : "Acesse seu sistema"}
        </p>

        <form onSubmit={handleAuth} className="auth-form">
          <div className="input-group">
            <label>Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="exemplo@email.com"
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

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="auth-btn-primary">
            {isRegistering ? "Cadastrar" : "Entrar"}
          </button>
        </form>

        <div className="auth-footer">
          {isRegistering ? "Já tem conta? " : "Não tem conta? "}
          <span onClick={() => setIsRegistering(!isRegistering)} className="link-action">
            {isRegistering ? "Fazer Login" : "Criar uma agora"}
          </span>
        </div>
      </div>
    </div>
  );
}