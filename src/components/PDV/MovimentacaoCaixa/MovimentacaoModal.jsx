import React, { useState, useEffect, useRef } from 'react';
import './MovimentacaoModal.css';

export default function MovimentacaoModal({ onConfirmar, onCancelar }) {
    // ESTADOS
    const [etapa, setEtapa] = useState('SELECAO'); // 'SELECAO' ou 'PREENCHIMENTO'
    const [tipoSelecionado, setTipoSelecionado] = useState(null); // 'SANGRIA' ou 'REFORCO'
    const [valor, setValor] = useState('');
    const [motivo, setMotivo] = useState('');

    // REFS
    const inputValorRef = useRef(null);
    const overlayRef = useRef(null); // <--- Referência para a janela inteira

    // CONTROLE DE FOCO
    useEffect(() => {
        if (etapa === 'SELECAO') {
            // Foca no overlay (janela) para capturar o ESC, mas sem marcar botões
            // O setTimeout garante que o elemento já renderizou
            setTimeout(() => overlayRef.current?.focus(), 50);
        } else if (etapa === 'PREENCHIMENTO') {
            // Se for para preencher, foca direto no input de valor
            setTimeout(() => inputValorRef.current?.focus(), 100);
        }
    }, [etapa]);

    // HANDLERS
    const selecionarTipo = (tipo) => {
        setTipoSelecionado(tipo);
        setEtapa('PREENCHIMENTO');
        setValor('');
        setMotivo('');
    };

    const handleKeyDownGlobal = (e) => {
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation(); // Impede que o evento suba para o PDV
            
            if (etapa === 'PREENCHIMENTO') {
                setEtapa('SELECAO'); // Volta para seleção
            } else {
                onCancelar(); // Fecha o modal
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!valor || parseFloat(valor) <= 0) return;
        if (!tipoSelecionado) return;

        onConfirmar({ 
            tipo: tipoSelecionado, 
            valor, 
            motivo: motivo || (tipoSelecionado === 'SANGRIA' ? 'Retirada Diversa' : 'Suprimento de Caixa')
        });
    };

    // Definições visuais baseadas no tipo
    const isSangria = tipoSelecionado === 'SANGRIA';
    const corTitulo = isSangria ? '#d1494b' : '#10b981';
    const textoTitulo = isSangria ? 'Sangria de Caixa' : 'Suprimento de Caixa';
    const iconeTitulo = isSangria ? 'fa-arrow-trend-down' : 'fa-arrow-trend-up';

    return (
        <div 
            ref={overlayRef}
            className="mov-overlay" 
            onKeyDown={handleKeyDownGlobal}
            tabIndex={-1} // <--- Permite que a div receba foco programático
            style={{ outline: 'none' }} // <--- Remove a borda azul de foco do navegador
        >
            <div className="mov-container">
                
                {etapa === 'SELECAO' ? (
                    <>
                        <div className="mov-header">
                            <h2><i className="fa-solid fa-shuffle"></i> Movimentação</h2>
                            <p className="mov-subtitulo">Selecione o tipo de operação</p>
                        </div>

                        <div className="mov-opcoes-grid">
                            {/* Botão Sangria */}
                            <button 
                                className="card-opcao sangria"
                                onClick={() => selecionarTipo('SANGRIA')}
                                // Sem autoFocus aqui
                            >
                                <i className="fa-solid fa-hand-holding-dollar"></i>
                                <h3>Sangria / Retirada</h3>
                                <span>(Sair dinheiro)</span>
                            </button>

                            {/* Botão Reforço */}
                            <button 
                                className="card-opcao reforco"
                                onClick={() => selecionarTipo('REFORCO')}
                            >
                                <i className="fa-solid fa-piggy-bank"></i>
                                <h3>Suprimento / Reforço</h3>
                                <span>(Entrar dinheiro)</span>
                            </button>
                        </div>
                        
                        <div className="mov-footer" style={{justifyContent:'center'}}>
                            <span style={{fontSize:'12px', color:'#94a3b8'}}></span>
                        </div>
                    </>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div className="mov-header">
                            <h2 style={{ color: corTitulo }}>
                                <i className={`fa-solid ${iconeTitulo}`}></i> {textoTitulo}
                            </h2>
                        </div>

                        <div className="form-movimentacao">
                            <div>
                                <label className="input-label-moderno">Valor da Movimentação</label>
                                <div className="mov-valor-wrapper">
                                    <span className="mov-simbolo">R$</span>
                                    <input 
                                        ref={inputValorRef}
                                        type="number" 
                                        step="0.01"
                                        className="input-valor-mov"
                                        placeholder="0,00"
                                        value={valor}
                                        onChange={e => setValor(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="input-label-moderno">Motivo / Descrição</label>
                                <input 
                                    type="text" 
                                    className="input-texto-mov"
                                    placeholder={isSangria ? "Ex: Pagamento Fornecedor..." : "Ex: Troco extra..."}
                                    value={motivo}
                                    onChange={e => setMotivo(e.target.value)}
                                    autoComplete="off"
                                />
                            </div>
                        </div>

                        <div className="mov-footer">
                            <button type="button" className="btn-voltar" onClick={() => setEtapa('SELECAO')}>
                                Voltar
                            </button>
                            
                            <button type="submit" className={`btn-confirmar ${isSangria ? 'sangria' : 'reforco'}`}>
                                Confirmar
                            </button>
                        </div>
                    </form>
                )}

            </div>
        </div>
    );
}