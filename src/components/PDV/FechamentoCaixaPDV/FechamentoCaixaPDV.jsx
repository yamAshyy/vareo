import React, { useState, useEffect, useRef } from 'react';
import './FechamentoCaixaPDV.css';

export default function FechamentoCaixaPDV({ 
    operador, 
    fundoInicial, 
    resumoDoBanco, 
    onConfirmarFechamento, 
    onCancelar 
}) {
    const [valorConferencia, setValorConferencia] = useState('');
    const inputRef = useRef(null);
    
    // Tratamento de dados padrão
    const vendas = resumoDoBanco?.vendas || { dinheiro: 0, cartao: 0, pix: 0, total: 0 };
    const mov = resumoDoBanco?.movimentacoes || { sangria: 0, reforco: 0 };

    // Cálculo do esperado
    const dinheiroEmCaixaEsperado = 
        (fundoInicial || 0) + 
        vendas.dinheiro + 
        mov.reforco - 
        mov.sangria;

    const diferenca = valorConferencia ? (parseFloat(valorConferencia) - dinheiroEmCaixaEsperado) : 0;

    const handleConfirmar = () => {
        const valorInformado = valorConferencia ? parseFloat(valorConferencia) : 0;
        onConfirmarFechamento(valorInformado);
    };

    useEffect(() => {
        // Foco automático no input ao abrir
        setTimeout(() => inputRef.current?.focus(), 100);
    }, []);

    return (
        <div className="fechamento-overlay">
            <div className="fechamento-container">
                
                {/* HEADER - Igual ao Modal de Pesquisa */}
                <div className="fechamento-header">
                    <h2>
                        <i className="fa-solid fa-cash-register"></i> 
                        Fechamento de Caixa
                        <span className="subtitulo-operador">Operador: {operador}</span>
                    </h2>
                </div>

                <div className="fechamento-body">
                    
                    {/* COLUNA ESQUERDA: Resumo (Visual Clean) */}
                    <div className="coluna-resumo">
                        <div className="titulo-secao">Extrato da Gaveta</div>
                        <table className="tabela-clean">
                            <tbody>
                                <tr>
                                    <td>Fundo Inicial</td>
                                    <td className="valor">R$ {fundoInicial.toFixed(2)}</td>
                                </tr>
                                <tr>
                                    <td>Vendas em Dinheiro</td>
                                    <td className="valor txt-verde">+ R$ {vendas.dinheiro.toFixed(2)}</td>
                                </tr>
                                <tr>
                                    <td>Reforços</td>
                                    <td className="valor txt-verde">+ R$ {mov.reforco.toFixed(2)}</td>
                                </tr>
                                <tr>
                                    <td>Sangrias</td>
                                    <td className="valor txt-vermelho">- R$ {mov.sangria.toFixed(2)}</td>
                                </tr>
                            </tbody>
                        </table>

                        <div className="box-total-esperado">
                            <span>TOTAL ESPERADO (SISTEMA)</span>
                            <strong>R$ {dinheiroEmCaixaEsperado.toFixed(2)}</strong>
                        </div>

                        {/* Informações Extras (Pix/Cartão não afetam gaveta física, mas mostramos) */}
                        <div className="titulo-secao" style={{marginTop: '20px'}}>Outros Recebimentos</div>
                        <table className="tabela-clean">
                            <tbody>
                                <tr>
                                    <td>Pix</td>
                                    <td className="valor txt-azul">R$ {vendas.pix.toFixed(2)}</td>
                                </tr>
                                <tr>
                                    <td>Cartão</td>
                                    <td className="valor txt-azul">R$ {vendas.cartao.toFixed(2)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* COLUNA DIREITA: Contagem (Estilo Quantidade) */}
                    <div className="coluna-acao">
                        <label className="label-input-grande">Quanto tem em dinheiro na gaveta?</label>
                        
                        <div className="wrapper-input-gigante">
                            <span className="simbolo-moeda">R$</span>
                            <input 
                                ref={inputRef}
                                type="number" 
                                className="input-gigante"
                                placeholder="0.00"
                                value={valorConferencia}
                                onChange={e => setValorConferencia(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleConfirmar()}
                            />
                        </div>

                        {valorConferencia && (
                            <div className={`feedback-diferenca ${diferenca >= -0.10 ? 'ok' : 'erro'}`}>
                                {diferenca >= -0.10 
                                    ? `Caixa Batendo ${diferenca > 0 ? '(Sobra)' : ''}` 
                                    : 'Atenção: Falta Dinheiro'}
                                <br/>
                                <span style={{fontSize:'0.8em'}}>Dif: R$ {diferenca.toFixed(2)}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* FOOTER - Botões Alinhados */}
                <div className="fechamento-footer">
                    <button className="btn-acao btn-cancelar" onClick={onCancelar}>
                        Cancelar
                    </button>
                    <button className="btn-acao btn-confirmar" onClick={handleConfirmar}>
                        Confirmar Fechamento
                    </button>
                </div>

            </div>
        </div>
    );
}