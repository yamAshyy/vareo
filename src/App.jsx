import React, { useState, useEffect } from "react";
import { supabase } from "./supabase"; 

import '@fortawesome/fontawesome-free/css/all.min.css';
import './App.css';

import SplashScreen from "./components/Ui/SplashScreen"; 
import HomeScreen from "./components/Auth/HomeScreen";
import WelcomeBack from "./components/Auth/WelcomeBack"; 
import Dashboard from "./components/Dashboard/Dashboard"; 
import VendaPDV from "./components/PDV/VendaPDV"; 
import SettingsScreen from "./components/Settings/SettingsScreen"; 
import DownloadScreen from './components/Ui/DownloadScreen';

// Importação do Modal de Aviso (estilo pesquisa)
import PaymentWarningModal from "./components/Ui/PaymentWarningModal";

export default function App() {
  const [session, setSession] = useState(null);
  const [profileData, setProfileData] = useState(null); 
  const [appIsReady, setAppIsReady] = useState(false); 
  const [showSplash, setShowSplash] = useState(true);  
  const [appState, setAppState] = useState('CHECKING'); 
  const [showSettings, setShowSettings] = useState(false);

  // State de pagamento
  const [paymentStatus, setPaymentStatus] = useState({
    show: false,
    daysRemaining: 0
  });

  

  useEffect(() => {
    async function prepare() {
      try {
        const minTimer = new Promise(resolve => setTimeout(resolve, 2000));

        const dataFetch = async () => {
          const { data: { session } } = await supabase.auth.getSession();
          
          if (session) {
            setSession(session);
            setAppState('WELCOME');

            // 1. Busca Perfil
            const { data: profile } = await supabase
              .from('profiles')
              .select('username, avatar_url')
              .eq('id', session.user.id)
              .single();

            const rawName = profile?.username || session.user.user_metadata?.full_name || session.user.email?.split('@')[0];
            const parts = rawName.trim().split(/\s+/);
            const finalName = parts.length >= 2 ? `${parts[0]} ${parts[1]}` : parts[0];

            setProfileData({
              name: finalName,
              avatar: profile?.avatar_url || null,
              initial: finalName.charAt(0).toUpperCase()
            });

            // --- 2. VERIFICAÇÃO DE PAGAMENTO ---
            const { data: subData } = await supabase
                .from('app_subscriptions')
                .select('*')
                .eq('user_id', session.user.id)
                .single();

            if (subData) {
                const today = new Date();
                today.setHours(0,0,0,0);
                
                const [year, month, day] = subData.due_date.split('-');
                const dueDate = new Date(year, month - 1, day);

                const diffTime = dueDate - today;
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                // Se não pagou E (venceu OU falta pouco), ativa o flag para mostrar
                if (!subData.is_paid && diffDays <= 3) {
                    setPaymentStatus({ 
                        show: true, 
                        daysRemaining: diffDays 
                    });
                }
            }
          } else {
            setAppState('HOME');
          }
        };

        await Promise.all([minTimer, dataFetch()]);

      } catch (e) {
        console.warn("Erro no carregamento:", e);
      } finally {
        setAppIsReady(true);
      }
    }

    prepare();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (event === 'SIGNED_OUT') {
        setAppState('HOME');
        setShowSettings(false);
        setProfileData(null);
        setPaymentStatus({ show: false, daysRemaining: 0 }); 
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleOpenPDV = () => {
    setAppIsReady(false);
    setShowSplash(true);
    setTimeout(() => {
        if (window.electronAPI) window.electronAPI.setFullscreen(true);
        setAppState('PDV_ACTIVE');
        setAppIsReady(true);
    }, 2000);
  };

  const handleClosePDV = () => {
     if (window.electronAPI) window.electronAPI.setFullscreen(false);
     setAppState('DASHBOARD');
  };

  return (
    <div className="app-root" style={{width:'100%', height:'100vh', background:'#fff', overflow:'hidden'}}>
        
        {/* SPLASH SCREEN */}
        {showSplash && <SplashScreen isAppReady={appIsReady} onFinish={() => setShowSplash(false)} />}

        {/* --- MODAL DE AVISO --- */}
        {/* ALTERAÇÃO AQUI: Adicionado "appState === 'DASHBOARD'" na condição */}
        {/* Isso garante que ele só apareça depois que o WelcomeBack sumir e o Dashboard carregar */}
        {paymentStatus.show && appState === 'DASHBOARD' && (
            <PaymentWarningModal 
                isOpen={true}
                daysRemaining={paymentStatus.daysRemaining}
                onClose={() => setPaymentStatus(prev => ({ ...prev, show: false }))}
            />
        )}

        {/* LOGIN */}
        {appState === 'HOME' && !session && (
            <div className="dashboard-fade-entry">
               <HomeScreen onLoginSuccess={() => setAppState('WELCOME')} />
            </div>
        )}

        {/* BOAS-VINDAS */}
        {/* O Modal NÃO aparecerá aqui por causa da condição acima */}
        {appState === 'WELCOME' && session && (
            <WelcomeBack 
                user={session.user} 
                profileData={profileData}
                onEnter={() => setAppState('DASHBOARD')} 
            />
        )}

        {/* DASHBOARD */}
        {appState === 'DASHBOARD' && session && (
            <div className="dashboard-fade-entry">
                <Dashboard 
                    user={session.user}
                    userDisplayName={profileData?.name || session.user.email} 
                    userAvatar={profileData?.avatar} 
                    onOpenPDV={handleOpenPDV}
                    onOpenSettings={() => setShowSettings(true)}
                />
            </div>
        )}

        {/* PDV */}
        {appState === 'PDV_ACTIVE' && session && (
            <div className="dashboard-fade-entry" style={{width: '100%', height: '100%'}}>
                <VendaPDV 
                    usuarioLogado={profileData?.name || session.user.email} 
                    onClose={handleClosePDV} 
                />
            </div>
        )}

        {showSettings && session && (
            <SettingsScreen 
                userDisplayName={profileData?.name} 
                onClose={() => setShowSettings(false)} 
            />
        )}
    </div>
  );
}