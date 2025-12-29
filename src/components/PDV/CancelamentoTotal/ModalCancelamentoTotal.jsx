import React, { useEffect, useRef } from "react";
import "./modalCancelamento.css";

export default function ModalCancelamentoTotal({ onConfirmar, onCancelar }) {
    
    // Referência para focar no botão de cancelar (segurança) ao abrir
    const btnCancelarRef = useRef(null);

    useEffect(() => {
        // Foca no botão "Não" assim que abre
        if(btnCancelarRef.current) {
            btnCancelarRef.current.focus();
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
                
                {/* Ícone de Alerta Animado ou Estático */}
                <div className="cancel-icon-wrapper">
                    <i className="fa-solid fa-triangle-exclamation"></i>
                </div>

                <div className="cancel-header">
                    <h2>Cancelar Venda?</h2>
                    <p>
                        Você está prestes a excluir todos os itens lançados.<br/>
                        <span className="text-danger">Essa ação não pode ser desfeita.</span>
                    </p>
                </div>

                <div className="cancel-actions">
                    <button 
                        className="btn-moderno btn-secundario" 
                        onClick={onCancelar}
                        ref={btnCancelarRef}
                    >
                        <div className="btn-content">
                            <span>Não</span>
                        </div>
                    </button>

                    <button 
                        className="btn-moderno btn-perigo" 
                        onClick={onConfirmar}
                    >
                        <div className="btn-content">
                            <span>Cancelar</span>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
}