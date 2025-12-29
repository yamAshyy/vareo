import React, { useState } from 'react';

export default function Sidebar({ actions, activeId, onLogout }) {
    
    const [isExpanded, setIsExpanded] = useState(false);

    const menuItems = [
        { id: 'home', label: 'Visão Geral', icon: 'fa-house', action: actions.onGoHome },
        { id: 'sales', label: 'Vendas', icon: 'fa-receipt', action: actions.onOpenSales },
        { id: 'products', label: 'Produtos', icon: 'fa-box-open', action: actions.onOpenProducts },
        { id: 'stock', label: 'Estoque', icon: 'fa-boxes-stacked', action: actions.onOpenStock }, // Novo
        { id: 'customers', label: 'Clientes', icon: 'fa-address-book', action: actions.onOpenCustomers },
        { id: 'suppliers', label: 'Fornecedores', icon: 'fa-truck', action: actions.onOpenSuppliers }, // Novo
        { id: 'promotions', label: 'Promoções', icon: 'fa-percent', action: actions.onOpenPromotions }, // Novo
        { id: 'cash', label: 'Caixas', icon: 'fa-cash-register', action: actions.onOpenCash }, // Novo
        { id: 'users', label: 'Usuários & Perm.', icon: 'fa-user-shield', action: actions.onOpenUsers }, // Novo
        { id: 'config', label: 'Configurações', icon: 'fa-gear', action: actions.onOpenSettings },
    ];

    return (
        <aside 
            className={`sidebar ${isExpanded ? 'expanded' : 'collapsed'}`}
            onMouseEnter={() => setIsExpanded(true)}
            onMouseLeave={() => setIsExpanded(false)}
        >
            <nav style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <ul className="nav-list">
                    {menuItems.map((item) => (
                        <li 
                            key={item.id} 
                            className={`nav-item ${activeId === item.id ? 'active' : ''}`}
                            onClick={item.action}
                        >
                            <div className="icon-container" title={!isExpanded ? item.label : ''}>
                                <i className={`fa-solid ${item.icon}`}></i>
                            </div>
                            <span className="nav-text">{item.label}</span>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="nav-item logout-btn" onClick={onLogout}>
                <div className="icon-container" title={!isExpanded ? 'Sair' : ''}>
                    <i className="fa-solid fa-arrow-right-from-bracket"></i>
                </div>
                <span className="nav-text">Sair do Sistema</span>
            </div>
        </aside>
    );
}