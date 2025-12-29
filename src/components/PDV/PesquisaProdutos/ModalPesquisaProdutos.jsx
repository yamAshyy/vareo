import React, { useState, useEffect, useRef, useMemo } from 'react';
import './ModalPesquisaProdutos.css';

export default function ModalPesquisaProdutos({ isOpen, onClose, listaProdutos, onConfirmar }) {
    const [termoBusca, setTermoBusca] = useState('');
    const [indexSelecionado, setIndexSelecionado] = useState(0);
    const [etapa, setEtapa] = useState('BUSCA'); 
    const [produtoFocado, setProdutoFocado] = useState(null);
    const [quantidade, setQuantidade] = useState(1);
    const [qtdVisivel, setQtdVisivel] = useState(50); 

    const inputBuscaRef = useRef(null);
    const inputQtdRef = useRef(null);
    const listaRef = useRef(null);

    // --- 1. Lógica de Filtro Inteligente ---
    const produtosFiltrados = useMemo(() => {
        // Garante que listaProdutos seja um array
        const baseProdutos = Array.isArray(listaProdutos) ? listaProdutos : [];

        // Remove duplicatas de forma segura
        const unicos = [];
        const idsVistos = new Set();
        
        baseProdutos.forEach((p, idx) => {
            // Usa ID, Barcode ou o próprio Index como chave para não travar a lista
            const chaveUnica = p.id || p.barcode || `temp-${idx}`;
            if (!idsVistos.has(chaveUnica)) {
                idsVistos.add(chaveUnica);
                unicos.push(p);
            }
        });

        if (!termoBusca) return unicos;

        const termo = termoBusca.toLowerCase().trim();

        return unicos.filter(p => {
            const name = p.name ? p.name.toLowerCase() : '';
            const barcode = p.barcode ? p.barcode.toString().toLowerCase() : '';
            return name.includes(termo) || barcode.includes(termo);
        });
    }, [listaProdutos, termoBusca]);

    // --- 2. Resetar estados ao abrir ---
    useEffect(() => {
        if (isOpen) {
            setTermoBusca('');
            setIndexSelecionado(0);
            setEtapa('BUSCA');
            setQuantidade(1);
            setProdutoFocado(null);
            setQtdVisivel(50);
            setTimeout(() => {
                inputBuscaRef.current?.focus();
            }, 150);
        }
    }, [isOpen]);

    // Ajusta o index selecionado se a lista filtrar e o index ficar "fora" do range
    useEffect(() => {
        if (indexSelecionado >= produtosFiltrados.length && produtosFiltrados.length > 0) {
            setIndexSelecionado(produtosFiltrados.length - 1);
        } else if (produtosFiltrados.length === 0) {
            setIndexSelecionado(0);
        }
    }, [produtosFiltrados.length, indexSelecionado]);

    // --- 3. Scroll Automático ---
    useEffect(() => {
        if (listaRef.current && produtosFiltrados.length > 0) {
            const rowHeight = 49; 
            const container = listaRef.current;
            
            if (indexSelecionado >= qtdVisivel - 5) {
                setQtdVisivel(prev => prev + 50);
            }

            const visibleRows = Math.floor(container.clientHeight / rowHeight);
            const scrollPos = container.scrollTop / rowHeight;
            
            if (indexSelecionado >= visibleRows + scrollPos - 1) {
                 container.scrollTop = (indexSelecionado - visibleRows + 2) * rowHeight;
            } else if (indexSelecionado < scrollPos) {
                 container.scrollTop = indexSelecionado * rowHeight;
            }
        }
    }, [indexSelecionado, produtosFiltrados.length, qtdVisivel]);

    // --- Handlers de Teclado ---
    const handleKeyDownBusca = (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setIndexSelecionado(prev => (prev < produtosFiltrados.length - 1 ? prev + 1 : prev));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setIndexSelecionado(prev => (prev > 0 ? prev - 1 : 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (produtosFiltrados.length > 0) {
                const prod = produtosFiltrados[indexSelecionado];
                selecionarProduto(prod);
            }
        } else if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
        }
    };

    const handleKeyDownQtd = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            confirmarFinal();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            setEtapa('BUSCA');
            setQuantidade(1);
            setTimeout(() => inputBuscaRef.current?.focus(), 100);
        }
    };

    const selecionarProduto = (prod) => {
        if (!prod) return;
        setProdutoFocado(prod);
        setEtapa('QUANTIDADE');
        setTimeout(() => inputQtdRef.current?.select(), 100);
    };

    const confirmarFinal = () => {
        if (quantidade > 0 && produtoFocado) {
            onConfirmar(produtoFocado, quantidade);
            onClose(); 
        }
    };

    if (!isOpen) return null;

    const produtosVisiveis = produtosFiltrados.slice(0, qtdVisivel);

    return (
        <div className="modal-pesquisa-overlay">
            <div className="modal-pesquisa-container">
                <div className="modal-pesquisa-header">
                    <h2><i className="fa-solid fa-magnifying-glass"></i> Pesquisar Produto</h2>
                    <button className="fechar-btn-icon" onClick={onClose} title="Fechar (ESC)">
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>

                {etapa === 'BUSCA' ? (
                    <>
                        <div className="barra-busca-container">
                             <div className="input-wrapper-moderno">
                                <i className="fa-solid fa-search" style={{color:'#94a3b8'}}></i>
                                <input 
                                    ref={inputBuscaRef}
                                    type="text" 
                                    className="input-pesquisa-moderno"
                                    placeholder="Digite o nome ou código de barras..."
                                    value={termoBusca}
                                    onChange={e => setTermoBusca(e.target.value)}
                                    onKeyDown={handleKeyDownBusca}
                                    autoComplete="off"
                                />
                             </div>
                        </div>

                        <div className="lista-produtos-scroll-moderno" ref={listaRef}>
                            <table className="tabela-pesquisa-moderna">
                                <thead className="tabela-header-fixo">
                                    <tr>
                                        <th style={{width:'20%'}}>Barcode</th>
                                        <th style={{width:'45%'}}>Descrição</th>
                                        <th style={{width:'20%', textAlign:'right'}}>Preço</th>
                                        <th style={{width:'15%', textAlign:'center'}}>Estoque</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {produtosVisiveis.map((prod, index) => (
                                        <tr 
                                            key={prod.id || `row-${index}`} 
                                            className={`linha-produto ${index === indexSelecionado ? 'selecionada' : ''}`}
                                            onClick={() => selecionarProduto(prod)}
                                            onMouseEnter={() => setIndexSelecionado(index)}
                                        >
                                            <td className="cod-celula">{prod.barcode || "S/ COD"}</td>
                                            <td className="nome-celula">{prod.name}</td>
                                            <td className="preco-celula">
                                                {parseFloat(prod.price || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                            </td>
                                            <td className="estoque-celula">
                                                <span className={`badge-estoque ${(prod.stock || 0) > 0 ? 'positivo' : 'zerado'}`}>
                                                    {prod.stock || 0}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    
                                    {produtosFiltrados.length === 0 && (
                                        <tr><td colSpan="4" style={{textAlign:'center', padding:'40px', color:'#94a3b8'}}>
                                            {listaProdutos && listaProdutos.length > 0 ? `Nenhum resultado para "${termoBusca}"` : "Carregando produtos ou estoque vazio..."}
                                        </td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                ) : (
                    <div className="area-quantidade-overlay">
                        <div className="card-quantidade-moderno">
                            <div className="qtd-header">
                                <span className="qtd-label-produto">Produto Selecionado</span>
                                <h3 className="qtd-nome-produto">{produtoFocado?.name}</h3>
                                <p className="qtd-preco-produto">
                                    {parseFloat(produtoFocado?.price || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} /un
                                </p>
                            </div>
                            
                            <div className="input-qtd-container">
                                <input 
                                    ref={inputQtdRef}
                                    type="number" 
                                    step="any"
                                    min="0.001"
                                    className="input-qtd-grande"
                                    value={quantidade}
                                    onChange={e => setQuantidade(Number(e.target.value))}
                                    onKeyDown={handleKeyDownQtd}
                                />
                                <span className="unidade-medida">UN</span>
                            </div>
                            
                             <div className="qtd-total-preview">
                                <span>Total Previsto:</span>
                                <strong>{((produtoFocado?.price || 0) * (quantidade || 0)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
                            </div>

                            <div className="modal-footer-atalhos" style={{justifyContent:'center', marginTop:'20px', border:'none', background:'transparent'}}>
                                <div className="atalho-item">
                                    <kbd>Enter</kbd> Confirmar | <kbd>Esc</kbd> Voltar
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}