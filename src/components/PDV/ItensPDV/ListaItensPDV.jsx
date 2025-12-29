// PDV/ItensPDV/ListaItensPDV.jsx

import React from 'react';
import './ListaItensPDV.css';

function ItemVenda({ item, index, isSelected, onClick }) {
    return (
        <div className={`item-venda ${isSelected ? 'selecionado' : ''}`} onClick={() => onClick(item, index)}>
            <div className="coluna-item-nome-codigo">
                <div className="item-nome">{item.name}</div> 
                <div className="item-barcode">{item.barcode}</div> 
            </div> 
            <div className="container-calculo">
                <span className="txt-qnt">{item.quantity}</span>
                <span className="txt-x">x</span>
                <span className="txt-valor">R$ {item.price.toFixed(2).replace('.', ',')}</span>
            </div>
            <div className="coluna-item-valor-total">
                R$ {item.total.toFixed(2).replace('.', ',')}
            </div>
        </div>
    );
}

// PDV/ItensPDV/ListaItensPDV.jsx

export default function ListaItensPDV({ itens, onItemClick, itemSelecionado }) {
    return (
        <div className="lista-itens-panel">
            {itens && itens.length > 0 ? (
                itens.map((item, index) => (
                    <ItemVenda 
                        // MUDANÇA AQUI: Usamos vendaItemId em vez de index
                        key={item.vendaItemId} 
                        item={item} 
                        index={index}
                        isSelected={itemSelecionado?.vendaItemId === item.vendaItemId}
                        onClick={onItemClick}
                    /> 
                ))
            ) : (
                <div className="Nenhum produto ainda"></div>
            )}
        </div>
    );
}