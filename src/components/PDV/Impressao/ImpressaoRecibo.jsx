import React, { forwardRef } from 'react';
import QRCode from "react-qr-code";
import './ImpressaoRecibo.css';

const ImpressaoRecibo = forwardRef(({ dadosVenda }, ref) => {
    if (!dadosVenda) return null;

    const { itens, financeiro, pagamentos, operador, codigoRecibo, dataLocal } = dadosVenda;
    
    const dataObj = dataLocal ? new Date(dataLocal) : new Date();
    const dataFormatada = dataObj.toLocaleDateString('pt-BR');
    const horaFormatada = dataObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    return (
        <div className="recibo-container" ref={ref}>
            <div className="text-center bold" style={{fontSize: '14px'}}>COMERCIAL SANTANA</div>
            <div className="text-center">RUA PARAGUAI, 1415 - CENTRO</div>
            <div className="text-center">CODÓ - MA</div>
            
            <div className="separator-solid"></div>
            <div className="text-center bold">*** CUPOM NÃO FISCAL ***</div>
            <div className="separator-solid"></div>
            
            <div className="flex-row bold" style={{fontSize: '9px'}}>
                <span className="col-desc">DESCRIÇÃO</span>
                <span className="col-calc">QTDxUNT</span>
                <span className="col-total">TOTAL</span>
            </div>
            <div className="separator"></div>

            {itens.map((item, index) => (
                <div key={index} className="item-block">
                    <span className="item-name">{item.name}</span>
                    <div className="flex-row">
                        <span className="col-desc" style={{fontSize: '8px'}}>{item.barcode || 'S/ COD'}</span>
                        <span className="col-calc">{Number(item.quantity)}x{Number(item.price).toFixed(2)}</span>
                        <span className="col-total bold">{Number(item.total).toFixed(2)}</span>
                    </div>
                </div>
            ))}

            <div className="separator"></div>

            <div className="flex-row">
                <span>TOTAL ITENS:</span>
                <span>{itens.length}</span>
            </div>
            <div className="flex-row">
                <span>DESCONTO:</span>
                <span>R$ {Number(financeiro.desconto || 0).toFixed(2)}</span>
            </div>
            
            <div className="flex-row bold total-box">
                <span>SUBTOTAL:</span>
                <span>R$ {Number(financeiro.subtotalVenda).toFixed(2)}</span>
            </div>

            <div className="bold" style={{fontSize: '10px'}}>PAGAMENTOS:</div>
            {pagamentos.map((p, i) => (
                <div key={i} className="flex-row">
                    <span>{p.metodo}:</span>
                    <span>R$ {Number(p.valor).toFixed(2)}</span>
                </div>
            ))}
            <div className="flex-row bold">
                <span>TROCO:</span>
                <span>R$ {Number(financeiro.troco).toFixed(2)}</span>
            </div>

            <div className="separator-solid"></div>

            <div className="qr-area">
                 {codigoRecibo && (
                    <QRCode value={codigoRecibo} size={70} fgColor="#000000" bgColor="#FFFFFF" />
                )}
            </div>

            <div className="info-footer text-center">
                <div className="bold">DATA: {dataFormatada} - {horaFormatada}</div>
                <div>OPERADOR: {operador}</div>
                <div style={{fontSize: '8px'}}>ID: {codigoRecibo}</div>
            </div>
            
            <div className="text-center bold" style={{marginTop: '10px'}}>OBRIGADO PELA PREFERÊNCIA!</div>
            <div className="text-center" style={{marginTop: '15px'}}>.</div>
        </div>
    );
});

export default ImpressaoRecibo;