import React from 'react';
import './PaymentWarningModal.css';

export default function PaymentWarningModal({ isOpen, onClose, daysRemaining }) {
    if (!isOpen) return null;

    // Define estilo baseando-se se já venceu (dias negativos) ou vai vencer
    const isLate = daysRemaining < 0;
    const daysAbs = Math.abs(daysRemaining);

    const themeColor = isLate ? '#d1494b' : '#f59e0b'; // Vermelho ou Laranja
    const iconClass = isLate ? 'fa-circle-xmark' : 'fa-circle-exclamation';
    
    return (
        <div className="payment-modal-overlay">
            <div className="payment-modal-container">
                
                {/* Header */}
                <div className="payment-modal-header">
                    <h2>
                        <i className="fa-solid fa-file-invoice-dollar" style={{color: themeColor}}></i> 
                        Atualização de Assinatura
                    </h2>
                    {/* Botão X para fechar (já que não bloqueia) */}
                    <button 
                        onClick={onClose}
                        style={{
                            background:'transparent', border:'1px solid #e2e8f0', 
                            borderRadius:'8px', width:'32px', height:'32px', cursor:'pointer', color:'#64748b'
                        }}
                    >
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>

                {/* Conteúdo Central */}
                <div className="payment-content">
                    
                    <i className={`fa-solid ${iconClass} warning-icon-large`} style={{color: themeColor}}></i>
                    
                    <h3 className="warning-title">
                        {isLate 
                            ? 'O Pagamento está em Atraso' 
                            : 'O Vencimento está Próximo'
                        }
                    </h3>

                    <p className="warning-message">
                        {isLate 
                            ? 'Identificamos que a data de vencimento da sua licença expirou. Por favor, regularize sua situação para garantir o acesso contínuo às atualizações.'
                            : 'Este é um lembrete amigável de que sua licença de uso vence em breve. Evite interrupções realizando o pagamento antes da data.'
                        }
                    </p>

                    <div className="payment-details-box">
                        <p style={{fontSize:'14px', color:'#94a3b8'}}>STATUS DA CONTA</p>
                        <p style={{fontSize:'20px', color: themeColor}}>
                            {isLate 
                                ? `Vencido há ${daysAbs} dia(s)` 
                                : `Vence em ${daysAbs} dia(s)`
                            }
                        </p>
                    </div>

                    <button 
                        className="btn-understand" 
                        onClick={onClose}
                        style={{backgroundColor: isLate ? '#d1494b' : '#1e293b'}}
                    >
                        Entendido
                    </button>
                </div>

                {/* Rodapé */}
                <div className="payment-modal-footer">
                    <span>Sistema de Gestão Vareo</span>
                    <span>Propriedade de YamProductions</span>
                </div>
            </div>
        </div>
    );
}