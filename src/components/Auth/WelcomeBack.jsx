import React, { useState } from 'react';
import { supabase } from '../../supabase'; 
import './WelcomeBack.css'; 

export default function WelcomeBack({ user, profileData, onEnter }) {
  const name = profileData?.name || user?.email?.split('@')[0] || 'Usuário';
  const avatar = profileData?.avatar || null;
  const initial = profileData?.initial || name.charAt(0).toUpperCase();

  const [isExiting, setIsExiting] = useState(false);

  const handleEnter = () => {
    // 1. Inicia o Fade Out
    setIsExiting(true);
    
    // 2. Espera exatamente o tempo da transição CSS (0.6s)
    setTimeout(() => {
      onEnter(); // Troca para o Dashboard
    }, 600);
  };

  return (
    <div className={`wb-desktop-container ${isExiting ? 'fade-out-exit' : ''}`}>
      
      <div className="wb-desktop-avatar">
        {avatar ? (
          <img src={avatar} alt="Perfil" className="wb-img-cover" />
        ) : (
          <div className="wb-initials-box">{initial}</div>
        )}
      </div>

      <h1 className="wb-desktop-title">
        Bem-vindo de volta, <span className="wb-name-highlight">{name}</span>
      </h1>
      
      <p className="wb-desktop-subtitle">
        O sistema está pronto. Podemos continuar?
      </p>

      <div className="wb-desktop-actions">
        <button onClick={handleEnter} className="wb-btn-enter-large">
          Acessar Sistema <span style={{ marginLeft: 10 }}>&rarr;</span>
        </button>
        
        <button onClick={() => supabase.auth.signOut()} className="wb-btn-text-only">
          Trocar de conta
        </button>
      </div>

    </div>
  );
}