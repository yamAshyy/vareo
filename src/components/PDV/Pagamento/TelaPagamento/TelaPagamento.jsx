// PDV/TelaPagamento.jsx
import React from 'react';
import './TelaPagamento.css';

export default function TelaPagamento({ subtotal, restante, onFechar }) {
    
    // Verifica se já foi pago algo (se restante é menor que subtotal)
    const vendaParcial = restante < subtotal;

    return (
        <div className="tela-pagamento-overlay">
            <div className="tela-pagamento-conteudo">
                <h2>1 - Dinheiro 2 - Cartão Débito 3 - Pix </h2>
                
                {vendaParcial ? (
                    // 🚀 MENSAGEM QUANDO FALTA DINHEIRO (PAGAMENTO MÚLTIPLO)
                    <p className="opcoes-pagamento">
                        Falta pagar <strong style={{color: '#d1494b'}}>R$ {restante.toFixed(2).replace('.', ',')}, selecione um método de pagamento.</strong>
                    </p>
                ) : (
                    // MENSAGEM PADRÃO
                    <p className="opcoes-pagamento">
                        Selecione um método de pagamento
                    </p>
                )}
                
            </div>
        </div>
    );
}