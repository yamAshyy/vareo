import React, { useState, useEffect } from "react";
import { supabase } from "../../supabase";
import "./products.css";

// Importa os modais (Mantidos iguais)
import ProductRegister from "./ProductRegister";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import ProductProperties from "./ProductProperties";

export default function ProductsScreen({ user, onBack }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [showRegister, setShowRegister] = useState(false);
  const [showProperties, setShowProperties] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  // Menu Contexto
  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0, product: null });
  const [visibleLimit, setVisibleLimit] = useState(50); 

  // Stats Fictícios
  const [totalStockValue, setTotalStockValue] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);

  // Fecha menu ao clicar fora
  useEffect(() => {
    const handleClick = () => setContextMenu({ ...contextMenu, visible: false });
    window.addEventListener("click", handleClick); // Use click normal
    // Bloqueia scroll quando menu aberto (opcional, mas ajuda)
    return () => window.removeEventListener("click", handleClick);
  }, [contextMenu]);

  // Tecla ESC
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        if (contextMenu.visible) setContextMenu({ ...contextMenu, visible: false });
        else if (showRegister) setShowRegister(false);
        else if (showProperties) setShowProperties(false);
        else if (showDeleteConfirm) setShowDeleteConfirm(false);
        else onBack();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onBack, showRegister, showProperties, showDeleteConfirm, contextMenu]); 

  const fetchProducts = async () => {
    if(!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('user_id', user.id)
        .order('code', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
      
      // Lógica de stats
      let totalValue = 0;
      let lowStock = 0;
      (data || []).forEach(p => {
          totalValue += (parseFloat(p.price || 0) * parseInt(p.stock || 0));
          // ALERTA DO PAINEL: Apenas abaixo de 10 conta como alerta crítico
          if (parseInt(p.stock || 0) < 10) lowStock++;
      });
      setTotalStockValue(totalValue);
      setLowStockCount(lowStock);

    } catch (error) {
      console.error("Erro ao buscar:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [user]);

  const handleProductSaved = (savedProduct, action) => {
    if (action === 'create') {
        setProducts(prev => [savedProduct, ...prev]);
    } else if (action === 'update') {
        setProducts(prev => prev.map(p => p.id === savedProduct.id ? savedProduct : p));
    }
    fetchProducts();
  };

  // --- CORREÇÃO DO POSICIONAMENTO DO MENU ---
  const handleRightClick = (e, product) => {
    e.preventDefault();
    // Usamos clientX e clientY para pegar a posição exata na janela visível
    // Combinado com position: fixed no CSS, o menu aparecerá exatamente no mouse
    setContextMenu({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        product: product
    });
  };

  // Funções de ação do menu
  const handleEdit = () => { setSelectedProduct(contextMenu.product); setShowRegister(true); };
  const handleProperties = () => { setSelectedProduct(contextMenu.product); setShowProperties(true); };
  const handleDeleteRequest = () => { setSelectedProduct(contextMenu.product); setShowDeleteConfirm(true); };
  const confirmDelete = async () => {
    if(!selectedProduct) return;
    try {
        const { error } = await supabase.from('products').delete().eq('id', selectedProduct.id);
        if (error) throw error;
        setProducts(prev => prev.filter(p => p.id !== selectedProduct.id));
        setShowDeleteConfirm(false);
        setSelectedProduct(null);
        fetchProducts(); 
    } catch (error) {
        alert("Erro ao deletar: " + error.message);
    }
  };
  
  const openNewRegister = () => { setSelectedProduct(null); setShowRegister(true); };

  const filteredProducts = products.filter(p => 
      (p.name && p.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.barcode && p.barcode.includes(searchTerm)) ||
      (p.code && p.code.toString().includes(searchTerm))
  );
  const visibleList = filteredProducts.slice(0, visibleLimit);

  const handleScroll = (e) => {
    const { scrollTop, clientHeight, scrollHeight } = e.target;
    if (scrollHeight - scrollTop <= clientHeight + 50) {
       if(visibleLimit < filteredProducts.length) setVisibleLimit(prev => prev + 50);
    }
  };

  // --- FUNÇÃO AUXILIAR PARA COR E TEXTO DO ESTOQUE ---
  const getStockStatus = (stock) => {
      const qtd = parseInt(stock || 0);
      if (qtd < 10) return { label: 'critical', class: 'critical' }; // < 10: Crítico (Alerta)
      if (qtd < 40) return { label: 'medium', class: 'medium' };     // < 40: Médio (Atenção)
      return { label: 'ok', class: 'ok' };                           // >= 40: Normal
  };

  return (
    <div className="products-container">
      
      {/* Header */}
      <div className="products-page-header">
         <div className="header-title-block">
            <h1>Gestão de Produtos</h1>
            <div className="header-subtitle">
               <i className="fa-solid fa-box-archive"></i>
               <span>{products.length} itens cadastrados</span> 
            </div>
         </div>
         
         <div className="header-toolbar">
             <button className="btn-toolbar"><i className="fa-solid fa-filter"></i> Filtrar</button>
             <button className="btn-toolbar"><i className="fa-solid fa-file-export"></i> Exportar</button>
             <button className="btn-new-product" onClick={openNewRegister}>
                <i className="fa-solid fa-plus"></i> Novo produto
             </button>
         </div>
      </div>

      {/* Pesquisa e Stats */}
      <div className="search-stats-bar">
          <div className="search-card">
              <div className="search-icon-wrapper"><i className="fa-solid fa-magnifying-glass"></i></div>
              <input 
                  type="text" 
                  className="search-input-products" 
                  placeholder="Buscar produto..." 
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
              />
          </div>
          
          <div className="stat-card">
              <div className="stat-icon"><i className="fa-solid fa-dollar-sign"></i></div>
              <div className="stat-info">
                  <span className="stat-value">R$ {totalStockValue.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                  <span className="stat-label">Total Estoque</span>
              </div>
          </div>
          
          <div className="stat-card">
              <div className="stat-icon alert"><i className="fa-solid fa-triangle-exclamation"></i></div>
              <div className="stat-info">
                  <span className="stat-value">{lowStockCount}</span>
                  <span className="stat-label">Alertas (Críticos)</span>
              </div>
          </div>
      </div>

      {/* Tabela Compacta */}
      <div className="product-list-panel">
         <div className="table-header-custom">
            <div className="col-code">Cód.</div>
            <div className="col-desc">Descrição</div>
            <div className="col-group">Grupo</div>
            <div className="col-barcode">Cód. Barras</div>
            <div className="col-stock">Estoque</div>
            <div className="col-price">Preço</div>
         </div>
         
         <div className="table-body-custom" onScroll={handleScroll}>
            {loading ? (
               <div style={{textAlign:'center', padding:'40px', color:'#94a3b8'}}>Carregando...</div>
            ) : visibleList.length === 0 ? (
               <div style={{textAlign:'center', padding:'40px', color:'#94a3b8'}}>Nenhum produto encontrado.</div>
            ) : (
               visibleList.map((prod) => {
                  const status = getStockStatus(prod.stock);
                  return (
                    <div 
                        key={prod.id} 
                        className="product-row-custom"
                        onContextMenu={(e) => handleRightClick(e, prod)}
                    >
                        <div className="col-code">{prod.code}</div>
                        <div className="col-desc">{prod.name}</div>
                        <div className="col-group">{prod.group_name}</div>
                        <div className="col-barcode">{prod.barcode || "-"}</div>
                        <div className="col-stock">
                            <span className={`stock-badge ${status.class}`}>
                                {prod.stock} {prod.unit}
                            </span>
                        </div>
                        <div className="col-price">R$ {parseFloat(prod.price || 0).toFixed(2)}</div>
                    </div>
                  );
               })
            )}
         </div>
      </div>

      {/* Modais */}
      {showRegister && <ProductRegister user={user} onClose={() => setShowRegister(false)} onSaved={handleProductSaved} productToEdit={selectedProduct} />}
      {showProperties && <ProductProperties product={selectedProduct} onClose={() => setShowProperties(false)} />}
      {showDeleteConfirm && <ConfirmDeleteModal product={selectedProduct} onClose={() => setShowDeleteConfirm(false)} onConfirm={confirmDelete} />}

      {/* Menu Contexto (Position Fixed) */}
      {contextMenu.visible && (
        <div className="custom-context-menu" style={{ top: contextMenu.y, left: contextMenu.x }}>
            <div className="menu-item" onClick={handleEdit}>
               Editar
            </div>
            <div className="menu-item" onClick={handleProperties}>
               Detalhes
            </div>
            <div className="menu-divider"></div>
            <div className="menu-item delete" onClick={handleDeleteRequest}>
               Deletar
            </div>
        </div>
      )}
    </div>
  );
}