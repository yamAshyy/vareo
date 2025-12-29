import React, { useState, useEffect, useRef, useCallback } from 'react';
import './sales.css';
import { buscarHistoricoVendasPaginado, deletarVendaPermanente } from './salesService';
import OperatorsAuth from '../Operators/OperatorsAuth'; 
import SaleDetailsModal from './SaleDetailsModal';

export default function SalesScreen() {
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(false);
    const [busca, setBusca] = useState('');
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0, sale: null });
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [selectedSaleDetails, setSelectedSaleDetails] = useState(null);

    const observer = useRef();
    const lastSaleElementRef = useCallback(node => {
        if (loading) return;
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                setPage(prevPage => prevPage + 1);
            }
        });
        if (node) observer.current.observe(node);
    }, [loading, hasMore]);

    const carregarVendas = async (paginaAtual, limparLista = false) => {
        setLoading(true);
        const novosDados = await buscarHistoricoVendasPaginado(paginaAtual, 20, busca);
        if (novosDados.length < 20) setHasMore(false);
        else setHasMore(true);
        setSales(prev => limparLista ? novosDados : [...prev, ...novosDados]);
        setLoading(false);
    };

    useEffect(() => { setPage(0); carregarVendas(0, true); }, [busca]);
    useEffect(() => { if (page > 0) carregarVendas(page, false); }, [page]);

    useEffect(() => {
        const handleClick = () => setContextMenu({ ...contextMenu, visible: false });
        window.addEventListener("click", handleClick);
        return () => window.removeEventListener("click", handleClick);
    }, [contextMenu]);

    const handleRightClick = (e, sale) => {
        e.preventDefault();
        setContextMenu({ visible: true, x: e.clientX, y: e.clientY, sale: sale });
    };

    const handleVisualizar = () => {
        setSelectedSaleDetails(contextMenu.sale);
    };

    const handleDeleteRequest = () => { setShowAuthModal(true); };

    const handleAuthorizedDelete = async () => {
        const saleToDelete = contextMenu.sale;
        if (!saleToDelete) return;
        try {
            await deletarVendaPermanente(saleToDelete.id, saleToDelete.status_classe);
            setSales(prev => prev.filter(s => s.id !== saleToDelete.id));
            setShowAuthModal(false);
            alert("Venda apagada.");
        } catch (error) {
            alert("Erro: " + error.message);
        }
    };

    const formatarData = (dataISO) => {
        if (!dataISO) return "--";
        const date = new Date(dataISO);
        return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    };

    const mascararCodigo = (codigo) => codigo && codigo.length > 3 ? codigo.substring(0, 3) + "..." : "...";

    return (
        <div className="sales-container">
            <div className="sales-header">
                <div className="sales-title">
                    <h1>Histórico de Vendas</h1>
                    <div className="sales-subtitle"><i className="fa-solid fa-receipt"></i> Movimentação Geral</div>
                </div>
                <div>
                    <button onClick={() => { setPage(0); carregarVendas(0, true); }} className="btn-toolbar">
                        {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-arrows-rotate"></i>} Atualizar
                    </button>
                </div>
            </div>

            <div className="sales-toolbar">
                 <div className="filter-card">
                    <i className="fa-solid fa-magnifying-glass" style={{color:'#94a3b8', marginRight:'10px'}}></i>
                    <input className="filter-input" placeholder="Buscar..." value={busca} onChange={(e) => setBusca(e.target.value)} />
                </div>
                <div className="stat-box">
                    <div className="stat-icon-sales"><i className="fa-solid fa-eye"></i></div>
                    <div className="stat-content"><h3>{sales.length}</h3><span>Exibidos</span></div>
                </div>
            </div>

            <div className="sales-list">
                <div className="sales-row-header">
                    <div className="col-id">Cód.</div>
                    <div className="col-date">Data/Hora</div>
                    <div className="col-client">Cliente</div>
                    <div className="col-method">Pagamento</div>
                    <div className="col-status">Status</div>
                    <div className="col-total">Valor</div>
                </div>
                <div className="sales-body">
                    {sales.map((sale, index) => {
                         const isLastElement = sales.length === index + 1;
                         return (
                            <div key={`${sale.id}-${index}`} className="sales-row" ref={isLastElement ? lastSaleElementRef : null} onContextMenu={(e) => handleRightClick(e, sale)}>
                                <div className="col-id" title={sale.codigo}>{mascararCodigo(sale.codigo)}</div>
                                <div className="col-date">{formatarData(sale.data)}</div>
                                
                                {/* REQUISITO: CLIENTE NÃO IDENTIFICADO */}
                                <div className="col-client">{sale.cliente || "Cliente não identificado"}</div>
                                
                                <div className="col-method"><i className="fa-regular fa-credit-card"></i> {sale.metodo}</div>
                                
                                {/* REQUISITO: STATUS COM CORES E ÍCONES */}
                                <div className="col-status">
                                    <span className={`badge-sale ${sale.status_classe}`}>
                                        {sale.status_texto}
                                    </span>
                                </div>

                                {/* REQUISITO: PONTO SE FOR ACIMA DE MIL */}
                                <div className="col-total">
                                    R$ {sale.total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </div>
                            </div>
                         );
                    })}
                    {loading && <div style={{padding:'15px',textAlign:'center'}}>Carregando...</div>}
                </div>
            </div>

            {contextMenu.visible && (
                <div className="custom-context-menu" style={{ top: contextMenu.y, left: contextMenu.x }}>
                    <div className="menu-item" onClick={handleVisualizar}>
                        <i className="fa-regular fa-eye"></i> Visualizar Detalhes
                    </div>
                    <div className="menu-divider"></div>
                    <div className="menu-item delete" onClick={handleDeleteRequest}>
                        <i className="fa-solid fa-trash"></i> Deletar Venda
                    </div>
                </div>
            )}

            {showAuthModal && <OperatorsAuth onAuthorized={handleAuthorizedDelete} onClose={() => setShowAuthModal(false)} />}
            
            {selectedSaleDetails && (
                <SaleDetailsModal 
                    venda={selectedSaleDetails} 
                    onClose={() => setSelectedSaleDetails(null)} 
                />
            )}
        </div>
    );
}