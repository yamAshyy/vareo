import React, { useEffect, useState } from 'react';
import './TopNotification.css';

export default function TopNotification({ notificacao, onClose }) {
    const [visible, setVisible] = useState(false);
    const [closing, setClosing] = useState(false);
    
    // Estado local para segurar o texto enquanto a animação de saída acontece
    const [displayData, setDisplayData] = useState({ msg: '', tipo: '' });

    useEffect(() => {
        // CENÁRIO 1: Chegou uma nova mensagem
        if (notificacao?.msg) {
            setDisplayData({
                msg: notificacao.msg,
                tipo: notificacao.tipo
            });

            setVisible(true);
            setClosing(false); 

            // Timer de 8 SEGUNDOS como solicitado
            if (notificacao.tipo === 'info') {
                const timer = setTimeout(() => {
                    handleClose();
                }, 8000); 
                return () => clearTimeout(timer);
            }
        } 
        // CENÁRIO 2: O sistema limpou a mensagem (ex: produto deu certo e limpou o erro)
        // Se a notificação virou "nada", mas a barra ainda está visível, mandamos fechar.
        else if (visible && !closing) {
            handleClose();
        }
    }, [notificacao]); // Roda toda vez que a prop muda

    const handleClose = () => {
        setClosing(true); // Começa a animação de saída

        // Espera o tempo exato da animação CSS (500ms)
        setTimeout(() => {
            setVisible(false);
            setClosing(false);
            if (onClose) onClose();
        }, 500);
    };

    // Se não estiver visível, não renderiza nada no DOM
    if (!visible) return null;

    const tipoClass = displayData.tipo === 'erro' ? 'is-error' : 'is-info';
    
    let animationClass = '';
    if (closing) {
        animationClass = 'exit';
    } else if (visible) {
        animationClass = 'show';
    }

    return (
        <div className={`top-notification-bar ${tipoClass} ${animationClass}`}>
            {/* Usamos displayData para o texto não sumir antes da barra */}
            <span className="notification-text">
                {displayData.msg}
            </span>

            {displayData.tipo === 'erro' && (
                <button 
                    className="notification-close-btn" 
                    onClick={handleClose}
                    type="button"
                >
                    CONFIRMAR
                </button>
            )}
        </div>
    );
}