import React from 'react';
import './DownloadScreen.css';

export default function DownloadModal({ isOpen, onClose }) {
    if (!isOpen) return null;

    const handleDownload = () => {
        // Coloque seu link real aqui
        alert("Iniciando download...");
        // window.location.href = "https://seu-link.com/setup.exe";
    };

    return (
        <div className="download-modal-overlay">
            <div className="download-modal-container">
                
                {/* Header */}
                <div className="download-modal-header">
                    <h2>
                        <i className="fa-solid fa-cloud-arrow-down" style={{color: '#4f46e5'}}></i> 
                        Instalar Aplicativo
                    </h2>
                    <button 
                        onClick={onClose}
                        className="btn-close-icon"
                        title="Fechar"
                    >
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>

                {/* Conteúdo Central */}
                <div className="download-content">
                    
                    {/* Ícone Principal */}
                    <div className="icon-badge">
                        <i className="fa-brands fa-windows"></i>
                    </div>
                    
                    <h3 className="download-title">Vareo Manager Desktop</h3>

                    <p className="download-message">
                        Tenha o controle total da sua loja. Baixe a versão mais recente para Windows (x64) e aproveite todos os recursos.
                    </p>

                    {/* Área de Ação (Split: Botão e QR) */}
                    <div className="action-area-grid">
                        
                        {/* Lado Esquerdo: Botão */}
                        <div className="download-action-box">
                            <span className="action-label">Versão para Computador</span>
                            <button className="btn-download-primary" onClick={handleDownload}>
                                <i className="fa-solid fa-download"></i>
                                Baixar Instalador
                            </button>
                            <span className="version-info">v2.1.0 • 145MB</span>
                        </div>

                        <div className="vertical-divider"></div>

                        {/* Lado Direito: QR Code */}
                        <div className="qr-action-box">
                            <span className="action-label">Versão Mobile</span>
                            <div className="qr-frame">
                                {/* Substitua pelo seu QR Code real depois */}
                                <img 
                                    src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://vareosystem.com/mobile" 
                                    alt="QR Code" 
                                />
                            </div>
                            <span className="version-info">Escaneie com a câmera</span>
                        </div>

                    </div>

                </div>

                {/* Rodapé */}
                <div className="download-modal-footer">
                    <span>Sistema de Gestão Vareo</span>
                    <a href="#" className="support-link">Precisa de ajuda na instalação?</a>
                </div>
            </div>
        </div>
    );
}