// NotificacaoErro.jsx
import React, { useEffect, useState } from 'react';

export default function NotificacaoErro({ mensagem, onConfirmar }) {
    // Estado para controlar a classe CSS de animação
    const [classeAnimacao, setClasseAnimacao] = useState('');

    // Se não tiver mensagem, não renderiza nada
    if (!mensagem) return null;

    useEffect(() => {
        // Ao montar o componente, espera 50ms e adiciona a classe 'show' para descer o painel
        const timer = setTimeout(() => {
            setClasseAnimacao('show');
        }, 50);

        return () => clearTimeout(timer);
    }, [mensagem]);

    const handleFechar = () => {
        // 1. Inicia a animação de saída (Fade Out - classe 'exit')
        setClasseAnimacao('exit');

        // 2. Espera a animação terminar (500ms) para chamar a função que limpa o erro real
        setTimeout(() => {
            if (onConfirmar) onConfirmar();
            setClasseAnimacao(''); // Limpa a classe para a próxima vez
        }, 500);
    };

    return (
    <div className="notificacao-overlay">
        <div className={`notificacao-painel-erro ${classeAnimacao}`}>
            <p className="notificacao-texto">{mensagem}</p>
            <button 
                className="notificacao-btn-confirmar" 
                onClick={handleFechar}
            >
                Confirmar
            </button>
        </div>
    </div>
);

}