import React, { useEffect, useRef } from "react";
import "../CancelamentoTotal/modalCancelamento.css"; // Reutilizando o estilo do modal de cancelamento

export default function ModalReiniciarSistema({ onConfirmar, onCancelar }) {
    const btnConfirmarRef = useRef(null);

    useEffect(() => {
        // Foca no botão de confirmar (ou cancelar, dependendo da preferência)
        if(btnConfirmarRef.current) {
            btnConfirmarRef.current.focus();
        }

        const handleKeyDown = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                onConfirmar();
            }
            if (e.key === 'Escape') {
                e.preventDefault();
                onCancelar();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onConfirmar, onCancelar]);

    return (
        <div className="modal-cancel-overlay">
            <div className="modal-cancel-card">
                
                {/* Ícone de Refresh/Atenção */}
                <div className="cancel-icon-wrapper" style={{ color: '#3b82f6', backgroundColor: '#eff6ff', boxShadow: '0 0 0 8px #dbeafe' }}>
                    <i className="fa-solid fa-rotate-right"></i>
                </div>

                <div className="cancel-header">
                    <h2>Reiniciar Sistema?</h2>
                    <p>
                        Isso irá recarregar a página e limpar o estado atual da venda em andamento.<br/>
                        <span style={{fontWeight:'600', color:'#3b82f6'}}>Deseja continuar?</span>
                    </p>
                </div>

                <div className="cancel-actions">
                    <button 
                        className="btn-moderno btn-secundario" 
                        onClick={onCancelar}
                    >
                        <div className="btn-content">
                            <span>Não, cancelar</span>
                            <kbd>ESC</kbd>
                        </div>
                    </button>

                    <button 
                        className="btn-moderno" 
                        style={{ backgroundColor: '#3b82f6', color: 'white' }}
                        onClick={onConfirmar}
                        ref={btnConfirmarRef}
                    >
                        <div className="btn-content">
                            <span>Sim, Reiniciar</span>
                            <kbd>ENTER</kbd>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
}