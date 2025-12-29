// PDV/FundoCaixaPDV.jsx
import React, { useState } from 'react';
import '../AberturaCaixaPDV/LoginPDV.css'; // Reusa o mesmo CSS para manter o padrão visual

export default function FundoCaixaPDV({ operador, onConfirmarFundo }) {
    const [valor, setValor] = useState('');

    const handleConfirmar = () => {
        // Aceita vírgula ou ponto
        const valorFormatado = valor.replace(',', '.');
        const valorFloat = parseFloat(valorFormatado);

        if (!isNaN(valorFloat)) {
            onConfirmarFundo(valorFloat);
        } else {
            // Se estiver vazio, assume 0
            if(valor === '') onConfirmarFundo(0);
            else alert("Valor inválido.");
        }
    };

    return (
        <div className="login-overlay">
            <div className="login-box">
                <h2>Valor inicial do caixa.</h2>
                <p style={{fontSize: '16px', color: '#262626ff', marginBottom: '20px'}}>
                    Confira antes de continuar, <strong>{operador}</strong>.
                </p>
                
                <div className="campo-group">
                    <label>Fundo de Caixa</label>
                    <input 
                        type="number" 
                        step="0.01"
                        placeholder="R$ 0,00"
                        value={valor}
                        onChange={(e) => setValor(e.target.value)}
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && handleConfirmar()}
                    />
                </div>

                <button onClick={handleConfirmar} className="btn-entrar">
                    ABRIR CAIXA
                </button>
            </div>
        </div>
    );
}