// PDV/InputRecebido.jsx
import React, { useState } from 'react';
import './InputRecebido.css';

export default function InputRecebido({ subtotal, valorRestante, metodo, onConfirmar, onFechar }) {
    
    const [valorRecebido, setValorRecebido] = useState(''); 
    
    // Mostra quanto falta pagar no label (Restante ou Total)
    const valorRestanteFormatado = `R$ ${valorRestante.toFixed(2).replace('.', ',')}`;

    const handleConfirm = () => {
        // Se o usuário der Enter sem digitar, assume que pagou o restante exato
        const valorFinal = valorRecebido ? parseFloat(valorRecebido) : valorRestante;

        if (valorFinal > 0) {
            onConfirmar({ 
                metodo, 
                valorRecebido: valorFinal 
            });
        }
    };
    
    return (
        <div className="tela-pagamento-overlay">
            <div className="input-recebido-conteudo">
                
                <div className="header-pagamento">
                    {/* Label muda para "Restante" se já houve pagamento, ou "Total" se é o primeiro */}
                    <span className="label-subtotal">
                        {valorRestante < subtotal ? "Restante a Pagar" : "Total a Pagar"}
                    </span>
                    <span className="valor-total">{valorRestanteFormatado}</span>
                </div>
                
                {/* 🚀 INPUT RESTAURADO COM PLACEHOLDER R$ 0,00 */}
                <input
                    type="number"
                    step="0.01"
                    className="valor-recebido-input"
                    value={valorRecebido}
                    placeholder="R$ 0,00"
                    onChange={(e) => setValorRecebido(e.target.value)}
                    autoFocus
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') handleConfirm();
                        if (e.key === 'Escape') onFechar();
                    }}
                />
                
                <button 
                    className="btn-confirmar-pagamento"
                    onClick={handleConfirm}
                >
                    Confirmar Pagamento
                </button>
            </div>
        </div>
    );
}