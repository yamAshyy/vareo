import React, { useEffect } from 'react';
import './ModalConfirmarExclusao.css'; 

export default function ModalConfirmarExclusao({ item, onConfirmar, onCancelar }) {
    
    // Ouve Enter e ESC
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                onConfirmar();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                onCancelar();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onConfirmar, onCancelar]);

    if (!item) return null;

    return (
        <div className="modal-exclusao-overlay">
            <div className="modal-exclusao-card">
                <div className="exclusao-icon">
                    <i className="fa-solid fa-trash-can"></i>
                </div>
                <h2>Remover este item?</h2>
                
                <div className="detalhes-item-exclusao">
                    <p className="nome">{item.nome}</p>
                    <p className="qtd-valor">
                        {item.quantidade}x R$ {parseFloat(item.valorUnitario).toFixed(2)}
                    </p>
                    <p className="total">
                        Total a remover: <strong>R$ {parseFloat(item.valorTotal).toFixed(2)}</strong>
                    </p>
                </div>

                <div className="exclusao-actions">
                    <button className="btn-cancelar" onClick={onCancelar}>
                        Cancelar
                    </button>
                    <button className="btn-confirmar-exclusao" onClick={onConfirmar}>
                        Confirmar
                    </button>
                </div>
            </div>
        </div>
    );
} 