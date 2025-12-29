import React, { useEffect, useState } from 'react';
import './SplashScreen.css';
import logoImg from '../../../assets/vareoWhite.png'; 

export default function SplashScreen({ isAppReady, onFinish }) {
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [shouldFadeOut, setShouldFadeOut] = useState(false);
  
  // Estados da Atualização
  const [updateStatus, setUpdateStatus] = useState({ status: 'idle', text: '' });

  useEffect(() => {
    // 1. Timer visual da animação do logo (2 segundos)
    const timer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, 2000);

    // 2. Inicia verificação de updates via Electron
    if (window.electronAPI) {
      window.electronAPI.onUpdateStatus((data) => {
        setUpdateStatus(data);
      });
      
      // Manda verificar
      window.electronAPI.checkForUpdates();
    } else {
      // Se não tiver API (ex: browser normal), finge que não tem update
      setUpdateStatus({ status: 'not-available' });
    }

    return () => {
      clearTimeout(timer);
      if(window.electronAPI) window.electronAPI.removeUpdateListener();
    };
  }, []);

  useEffect(() => {
    // LÓGICA DE SAÍDA:
    // Só sai se:
    // 1. Passou o tempo mínimo da animação (2s)
    // 2. O App carregou os dados (isAppReady)
    // 3. NÃO está baixando nem instalando atualização
    
    const isUpdating = ['checking', 'available', 'downloading', 'downloaded'].includes(updateStatus.status);
    
    // Se deu erro ou não tem update, consideramos como "livre para entrar"
    const updateFinished = ['not-available', 'error'].includes(updateStatus.status);

    // Se estiver em modo DEV ou navegador (status idle), deixa passar também
    const isIdle = updateStatus.status === 'idle';

    if (minTimeElapsed && isAppReady && (updateFinished || isIdle)) {
      setShouldFadeOut(true);
      
      const finishTimer = setTimeout(() => {
        if (onFinish) onFinish();
      }, 800);
      
      return () => clearTimeout(finishTimer);
    }
  }, [minTimeElapsed, isAppReady, onFinish, updateStatus]);

  return (
    <div className={`splash-container ${shouldFadeOut ? 'fade-out' : ''}`}>
      <div className="splash-content">
        
        {/* Mostra Spinner se estiver verificando ou baixando */}
        {(updateStatus.status === 'checking' || updateStatus.status === 'downloading') && (
           <div className="loading-spinner"></div>
        )}

        <img src={logoImg} alt="Vareo Logo" className="splash-logo" />
        
        {/* Texto de Status da Atualização */}
        <div className="update-text">
          {updateStatus.text}
        </div>
      </div>
    </div>
  );
}