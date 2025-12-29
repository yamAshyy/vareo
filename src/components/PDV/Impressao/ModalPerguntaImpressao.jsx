import React, { useState, useEffect } from 'react';
import './ModalPerguntaImpressao.css';
import ImpressaoRecibo from './ImpressaoRecibo';

export default function ModalImpressaoPro({ dadosVenda, onCancelar }) {
    const [impressoras, setImpressoras] = useState([]);
    const [config, setConfig] = useState({
        printerName: '',
        copies: 1,
        paperWidth: '80mm'
    });
    const [loading, setLoading] = useState(false);

    // Carrega impressoras do sistema ao abrir
    useEffect(() => {
        async function loadPrinters() {
            if (window.electronAPI) {
                const list = await window.electronAPI.getPrinters();
                setImpressoras(list);
                // Define a padrão
                const padrao = list.find(p => p.isDefault) || list[0];
                if (padrao) setConfig(prev => ({ ...prev, printerName: padrao.name }));
            }
        }
        loadPrinters();
    }, []);

    const handlePrint = async () => {
    setLoading(true);
    if (window.electronAPI) {
        // Espera a resposta da impressora
        await window.electronAPI.imprimirPedido(config);
    }
    setLoading(false);
    onCancelar(); // Fecha o modal só depois de imprimir
};

    return (
        <div className="print-modal-overlay">
            <div className="print-modal-container">
                
                {/* LADO ESQUERDO: CONFIGURAÇÕES */}
                <div className="print-settings">
                    <h2>Imprimir Recibo</h2>
                    
                    <div className="setting-group">
                        <label>Impressora</label>
                        <select 
                            value={config.printerName}
                            onChange={(e) => setConfig({...config, printerName: e.target.value})}
                        >
                            {impressoras.map(p => (
                                <option key={p.name} value={p.name}>
                                    {p.name} {p.isDefault ? '(Padrão)' : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="setting-group">
                        <label>Cópias</label>
                        <input 
                            type="number" 
                            min="1" 
                            value={config.copies}
                            onChange={(e) => setConfig({...config, copies: parseInt(e.target.value)})}
                        />
                    </div>

                    <div className="setting-group">
                        <label>Tamanho do Papel</label>
                        <select 
                            value={config.paperWidth}
                            onChange={(e) => setConfig({...config, paperWidth: e.target.value})}
                        >
                            <option value="80mm">Térmica 80mm</option>
                            <option value="58mm">Térmica 58mm</option>
                        </select>
                    </div>

                    <div className="print-actions">
                        <button className="btn-print-main" onClick={handlePrint} disabled={loading}>
                            {loading ? 'Enviando...' : 'IMPRIMIR AGORA'}
                        </button>
                        <button className="btn-print-cancel" onClick={onCancelar}>
                            Cancelar (Esc)
                        </button>
                    </div>
                </div>

                {/* LADO DIREITO: PREVIEW REAL */}
                <div className="print-preview-area">
                    <div className="preview-label">Pré-visualização</div>
                    <div className="preview-paper">
                        {/* Reutilizamos seu componente de recibo aqui */}
                        <ImpressaoRecibo dadosVenda={dadosVenda} />
                    </div>
                </div>

            </div>
        </div>
    );
}