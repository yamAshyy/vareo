import React, { useState } from "react";
import "./dashboard.css"; 
import { supabase } from "../../supabase";

// Layout
import WindowTopBar from "./layout/WindowTopBar";
import Sidebar from "./layout/Sidebar";
import HomeGrid from "./layout/HomeGrid";

// Telas principais
import ProductsScreen from "../Products/ProductsScreen";
import SalesScreen from "../Sales/SalesScreen";
import CustomersScreen from "../Customers/CustomersScreen";
import ReportsScreen from "../Reports/ReportsScreen";

// Telas de gestão
import SuppliersScreen from "../Suppliers/SuppliersScreen";
import StockScreen from "../Stock/StockScreen";
import PromotionsScreen from "../Promotions/PromotionsScreen";
import CashScreen from "../Cash/CashScreen";
import UsersScreen from "../Users/UsersScreen";

import OperatorsMain from "../Operators/OperatorsMain";

export default function Dashboard({ user, userDisplayName, onOpenPDV, onOpenSettings }) {
    
    const [activeTab, setActiveTab] = useState('home'); 
    const [showOperators, setShowOperators] = useState(false);
    const [isStandby, setIsStandby] = useState(false);

    // Função para encerrar a sessão do sistema
    const handleLogout = async () => {
        if(window.confirm("Deseja realmente sair do sistema?")) {
            await supabase.auth.signOut();
        }
    };

    // Ações de controle da janela (Minimizar, Maximizar, Fechar)
    const windowActions = {
        minimize: () => setIsStandby(true), 
        maximize: () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
            } else if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        },
        // ALTERADO AQUI: Fecha a janela diretamente
        close: () => {
            window.close(); 
        }
    };

    // Mapeamento de ações para Sidebar e HomeGrid
    const actions = {
        onOpenPDV, // Chama a função que abre a tela de vendas
        onGoHome: () => setActiveTab('home'),
        onOpenSales: () => setActiveTab('sales'),
        onOpenProducts: () => setActiveTab('products'),
        onOpenStock: () => setActiveTab('stock'),
        onOpenCustomers: () => setActiveTab('customers'),
        onOpenSuppliers: () => setActiveTab('suppliers'),
        onOpenPromotions: () => setActiveTab('promotions'),
        onOpenCash: () => setActiveTab('cash'),
        onOpenReports: () => setActiveTab('reports'),
        onOpenUsers: () => setActiveTab('users'),
        onOpenOperators: () => setShowOperators(true),
        onOpenSettings
    };

    // TELA DE PROTEÇÃO (STANDBY)
    if (isStandby) {
        return (
            <div 
                style={{
                    width:'100vw', 
                    height:'100vh', 
                    background:'#0f172a', 
                    display:'flex', 
                    flexDirection:'column', 
                    alignItems:'center', 
                    justifyContent:'center', 
                    color:'#fff', 
                    cursor:'pointer'
                }}
                onClick={() => setIsStandby(false)}
            >
                <div style={{
                    width:'80px', 
                    height:'80px', 
                    borderRadius:'20px', 
                    background:'#4f46e5', 
                    display:'flex', 
                    alignItems:'center', 
                    justifyContent:'center', 
                    fontSize:'40px', 
                    marginBottom:'20px', 
                    animation: 'pulse 2s infinite'
                }}>
                    <i className="fa-solid fa-layer-group"></i>
                </div>
                <h2 style={{fontWeight:'300', letterSpacing:'2px'}}>VAREO SYSTEM</h2>
                <style>{`
                    @keyframes pulse { 
                        0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(79, 70, 229, 0.7); } 
                        70% { transform: scale(1.05); box-shadow: 0 0 0 20px rgba(79, 70, 229, 0); } 
                        100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(79, 70, 229, 0); } 
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div className="app-container">
            {/* Barra de título do sistema */}
            <WindowTopBar 
                appName="Vareo Manager" 
                userDisplayName={userDisplayName}
                onMinimize={windowActions.minimize} 
                onMaximize={windowActions.maximize} 
                onClose={windowActions.close}
                onOpenPDV={onOpenPDV}
            />

            <div className="dashboard-layout">
                {/* Modal de Operadores (se ativado) */}
                {showOperators && <OperatorsMain onClose={() => setShowOperators(false)} />}
                
                {/* Menu Lateral */}
                <Sidebar actions={actions} activeId={activeTab} onLogout={handleLogout} />

                {/* Conteúdo Principal dinâmico */}
                <main className="main-content">
                    <div className="content-scroll">
                        
                        {activeTab === 'home' && <HomeGrid user={user} actions={actions} />}

                        {/* Telas renderizadas sob demanda */}
                        {activeTab === 'products' && (
                            <div className="card-panel" style={{padding:0, border:'none'}}>
                                <ProductsScreen user={user} onBack={() => setActiveTab('home')} />
                            </div>
                        )}
                        
                        {activeTab === 'sales' && <div className="card-panel" style={{padding:0, border:'none'}}><SalesScreen /></div>}
                        {activeTab === 'customers' && <div className="card-panel" style={{padding:0, border:'none'}}><CustomersScreen /></div>}
                        {activeTab === 'reports' && <div className="card-panel" style={{padding:0, border:'none'}}><ReportsScreen /></div>}
                        {activeTab === 'stock' && <div className="card-panel" style={{padding:0, border:'none'}}><StockScreen /></div>}
                        {activeTab === 'suppliers' && <div className="card-panel" style={{padding:0, border:'none'}}><SuppliersScreen /></div>}
                        {activeTab === 'promotions' && <div className="card-panel" style={{padding:0, border:'none'}}><PromotionsScreen /></div>}
                        {activeTab === 'cash' && <div className="card-panel" style={{padding:0, border:'none'}}><CashScreen /></div>}
                        {activeTab === 'users' && <div className="card-panel" style={{padding:0, border:'none'}}><UsersScreen /></div>}

                    </div>
                </main>
            </div>
        </div>
    );
}