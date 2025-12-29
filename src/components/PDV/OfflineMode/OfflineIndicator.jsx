import React from 'react';
import './OfflineIndicator.css';

export default function OfflineIndicator({ isOffline, vendasPendentes, progress, logMessage }) {
    // Se estiver online e não tiver pendências, não mostra nada
    if (!isOffline && vendasPendentes === 0) return null;

    // Calcula a largura da barra em %
    const widthBar = progress ? `${Math.min(Math.max(progress, 0), 100)}%` : '0%';

    return (
        <div className={`offline-banner ${isOffline ? 'mode-offline' : 'mode-sync'}`}>
            <div className="offline-content">
                {isOffline ? (
                    /* MODO OFFLINE (VERMELHO) */
                    <>
                        <i className="fa-solid fa-wifi-slash"></i>
                        <div className="offline-text">
                            <strong>MODO OFFLINE</strong>
                            <span>Vendas salvas no dispositivo.</span>
                        </div>
                    </>
                ) : (
                    /* MODO SINCRONIZANDO (AMARELO/BARRA) */
                    <div className="sync-container">
                        <div className="sync-header">
                            <i className="fa-solid fa-arrows-rotate fa-spin"></i>
                            <div className="sync-info">
                                <strong>SINCRONIZANDO DADOS...</strong>
                                {/* Mostra o Log Pequeno aqui */}
                                <span className="sync-log">{logMessage || "Iniciando..."}</span>
                            </div>
                        </div>

                        {/* Barra de Progresso */}
                        <div className="progress-track">
                            <div className="progress-fill" style={{ width: widthBar }}></div>
                        </div>
                    </div>
                )}
            </div>

            {/* Contador de Pendências (só mostra se for offline ou se ainda tiver sobrando) */}
            {vendasPendentes > 0 && (
                <div className="badge-pendente">
                    {vendasPendentes} {vendasPendentes === 1 ? 'Pendente' : 'Pendentes'}
                </div>
            )}
        </div>
    );
}