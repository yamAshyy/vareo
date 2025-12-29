import React from 'react';
// IMPORTANTE: Ajuste o caminho abaixo para onde você salvou a imagem dentro do projeto (ex: na pasta assets)
import logoVareo from '../../../../assets/VareoIcon.png'; 

export default function WindowTopBar({ appName, userDisplayName, onMinimize, onMaximize, onClose, onOpenPDV }) {
    
    return (
        <div className="window-titlebar">
            {/* Lado Esquerdo: Logo Vareo e Nome */}
            <div className="window-drag-region">
                {/* Aqui está a imagem substituindo o ícone antigo */}
                <img 
                    src={logoVareo} 
                    alt="Logo Vareo" 
                    className="app-icon-img"
                    // Adicionei um estilo inline básico para garantir que não fique gigante, 
                    // mas o ideal é colocar no CSS (ex: height: 24px)
                    style={{ height: '24px', objectFit: 'contain' }}
                />
                
                {/* Nome alterado para Vareo */}
                <span className="window-title">YamProductions</span>
            </div>

            {/* CENTRO: Botão de Ação Principal (PDV) */}
            <div className="window-center-action">
                <button className="btn-topbar-pdv" onClick={onOpenPDV}>
                    <i className="fa-solid fa-cart-shopping"></i>
                    ㅤㅤABRIR PDV DO CAIXAㅤㅤ            
                </button>
            </div>

            {/* Lado Direito: Usuário e Controles */}
            <div className="window-right-section">
                <div className="window-user-info">
                    <i className="fa-regular fa-circle-user"></i>
                    <span>{userDisplayName || 'Admin'}</span>
                </div>

                <div className="window-controls">
                    <button className="win-btn minimize" onClick={onMinimize} title="Minimizar">
                        <i className="fa-solid fa-minus"></i>
                    </button>
                    <button className="win-btn maximize" onClick={onMaximize} title="Maximizar">
                        <i className="fa-regular fa-square"></i>
                    </button>
                    <button className="win-btn close" onClick={onClose} title="Sair">
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>
        </div>
    );
}