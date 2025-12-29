import React, { useEffect, useState } from "react";
import "./SaleDetailsModal.css";
import { buscarItensDaVenda } from "./salesService";

export default function SaleDetailsModal({ venda, onClose }) {
    const [itens, setItens] = useState([]);
    const [loading, setLoading] = useState(true);

    // REQUISITO: FORMATAÇÃO COM MILHAR (PONTO)
    const formatMoney = (val) => {
        return parseFloat(val || 0).toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    const formatDate = (dateIso) => new Date(dateIso).toLocaleString('pt-BR');

    useEffect(() => {
        const carregarItens = async () => {
            if (venda) {
                setLoading(true);
                const dados = await buscarItensDaVenda(venda.id, venda.status_classe);
                setItens(dados || []);
                setLoading(false);
            }
        };
        carregarItens();
    }, [venda]);

    if (!venda) return null;

    const valorTotal = parseFloat(venda.total || 0);
    const valorTroco = parseFloat(venda.troco || 0);
    const valorRecebidoReal = parseFloat(venda.valor_recebido || (valorTotal + valorTroco));

    return (
        <div className="details-overlay" onClick={onClose}>
            <div className="details-modal" onClick={(e) => e.stopPropagation()}>
                
                <div className="details-header">
                    <div className="details-title">
                        <h2>Detalhes da Venda</h2>
                        <div className="details-subtitle">RECIBO: {venda.codigo}</div>
                    </div>
                    <div className="header-status-group">
                        {/* REQUISITO: STATUS COM CORES E ÍCONE NO CABEÇALHO */}
                         <span className={`status-tag ${venda.status_classe}`}>
                            {venda.status_classe === 'paid' ? <i className="fa-solid fa-check"></i> : <i className="fa-solid fa-xmark"></i>}
                            {venda.status_texto}
                        </span>
                        <div className="sessao-badge">
                            Sessão #{venda.sessao || "--"}
                        </div>
                    </div>
                </div>

                <div className="details-body">
                    <div className="info-grid-full">
                        <div className="info-card-item">
                            <i className="fa-regular fa-calendar"></i>
                            <div>
                                <label>Data e Hora</label>
                                <span>{formatDate(venda.data)}</span>
                            </div>
                        </div>
                        <div className="info-card-item">
                            <i className="fa-regular fa-user"></i>
                            <div>
                                <label>Operador</label>
                                <span>{venda.operador || "Não Identificado"}</span> 
                            </div>
                        </div>
                        <div className="info-card-item">
                             <i className="fa-regular fa-credit-card"></i>
                            <div>
                                <label>Pagamento</label>
                                <span>{venda.metodo}</span>
                            </div>
                        </div>
                        <div className="info-card-item">
                             <i className="fa-solid fa-user-tag"></i>
                            <div>
                                <label>Cliente</label>
                                {/* REQUISITO: CLIENTE NÃO IDENTIFICADO */}
                                <span>{venda.cliente || "Cliente não identificado"}</span>
                            </div>
                        </div>
                    </div>

                    <h3 className="section-title">Itens da Compra</h3>
                    <div className="items-table-container">
                        <div className="details-table-head">
                            <div className="dt-prod">Produto</div>
                            <div className="dt-qty">Qtd</div>
                            <div className="dt-price">Unit.</div>
                            <div className="dt-total">Total</div>
                        </div>
                        
                        <div className="items-scroll-area">
                            {loading ? (
                                <div style={{padding:'20px', textAlign:'center', color:'#94a3b8'}}>
                                    <i className="fa-solid fa-spinner fa-spin"></i> Carregando itens...
                                </div>
                            ) : (
                                itens.map((item, idx) => (
                                    <div key={idx} className="details-table-row">
                                        <div className="dt-prod">{item.product_name}</div>
                                        <div className="dt-qty">{item.quantity}</div>
                                        <div className="dt-price">R$ {formatMoney(item.unit_price)}</div>
                                        <div className="dt-total">R$ {formatMoney(item.total_price)}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="details-footer-totals">
                        <div className="total-row">
                            <span>Subtotal da Compra</span>
                            <span>R$ {formatMoney(valorTotal)}</span>
                        </div>
                        <div className="total-row">
                            <span>Valor Recebido</span>
                            <span style={{color: '#334155', fontWeight:'600'}}>R$ {formatMoney(valorRecebidoReal)}</span>
                        </div>
                        <div className="total-row highlight-troco">
                            <span>Troco</span>
                            <span>R$ {formatMoney(valorTroco)}</span>
                        </div>
                        <div className="total-row big">
                            <span>TOTAL FINAL</span>
                            <span>R$ {formatMoney(valorTotal)}</span>
                        </div>
                    </div>
                </div>

                <div className="details-actions">
                    <button className="btn-print-details" onClick={() => window.print()}>
                        <i className="fa-solid fa-print"></i> Imprimir
                    </button>
                    <button className="btn-close-details" onClick={onClose}>Fechar</button>
                </div>
            </div>
        </div>
    );
}