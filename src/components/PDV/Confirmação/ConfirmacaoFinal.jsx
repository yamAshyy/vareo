// ConfirmacaoFinal.jsx
import React, { useEffect } from 'react';
import './ConfirmacaoFinal.css'; 

export default function ConfirmacaoFinal({ troco, onConfirmarFinalizacao, onCancelar }) {
    
    const trocoFormatado = `R$ ${troco.toFixed(2).replace('.', ',')}`;

    // --- NOVO: Escuta o teclado diretamente aqui ---
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation(); // Impede que outros hooks peguem esse Enter
                onConfirmarFinalizacao(); // Chama a função que abre a impressão
            }
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                onCancelar();
            }
        };

        // Adiciona o evento
        window.addEventListener('keydown', handleKeyDown);
        
        // Remove quando fecha o modal
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onConfirmarFinalizacao, onCancelar]);

    return (
        <div className="tela-confirmacao-overlay">
            <div className="confirmacao-conteudo">
                <h3 className="confirmacao-titulo">Finalizar Venda</h3>
                <p className="confirmacao-mensagem">
                    Deseja finalizar a sua venda?
                </p>
                {troco > 0 && (
                    <p style={{fontSize: '18px', fontWeight: 'bold', color: 'green', margin: '10px 0'}}>
                        Troco: {trocoFormatado}
                    </p>
                )}
                
                <div className="confirmacao-botoes">
                    <button 
                        className="btn-confirmar-finalizacao sim"
                        onClick={onConfirmarFinalizacao}
                    >
                        Sim (Enter)
                    </button>
                    <button 
                        className="btn-confirmar-finalizacao nao"
                        onClick={onCancelar}
                    >
                        Não (ESC)
                    </button>
                </div>
            </div>
        </div>
    );
}