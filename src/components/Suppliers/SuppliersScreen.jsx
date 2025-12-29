import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import '../Sales/sales.css';
import SupplierRegister from './SupplierRegister'; // Importa o modal

export default function SuppliersScreen() {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showRegister, setShowRegister] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        async function fetchSuppliers() {
            const { data: { user } } = await supabase.auth.getUser();
            if(!user) return;
            setUser(user);

            const { data } = await supabase.from('suppliers').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
            setSuppliers(data || []);
            setLoading(false);
        }
        fetchSuppliers();
    }, []);

    return (
        <div className="sales-container">
            <div className="sales-header">
                <div className="sales-title">
                    <h1>Fornecedores</h1>
                    <div className="sales-subtitle"><i className="fa-solid fa-truck"></i> Parceiros de negócios</div>
                </div>
                <button className="btn-new-product" onClick={() => setShowRegister(true)}>
                    <i className="fa-solid fa-plus"></i> Novo Fornecedor
                </button>
            </div>
            
            <div className="sales-list">
                <div className="sales-row-header">
                    <div style={{flex:2}}>Razão Social / Nome</div>
                    <div style={{flex:1}}>CNPJ</div>
                    <div style={{flex:1}}>Telefone</div>
                    <div style={{width:'100px'}}>Status</div>
                </div>
                <div className="sales-body">
                    {loading ? <div style={{padding:'20px'}}>Carregando...</div> : suppliers.map((s) => (
                        <div key={s.id} className="sales-row">
                            <div style={{flex:2, fontWeight:'600', color:'#334155'}}>{s.name}</div>
                            <div style={{flex:1, color:'#64748b', fontFamily:'monospace'}}>{s.cnpj || '-'}</div>
                            <div style={{flex:1, color:'#64748b'}}>{s.phone || '-'}</div>
                            <div style={{width:'100px'}}>
                                <span className={`badge-sale ${s.status === 'Ativo' ? 'paid' : 'cancel'}`}>{s.status}</span>
                            </div>
                        </div>
                    ))}
                    {!loading && suppliers.length === 0 && <div style={{padding:'20px', color:'#888'}}>Nenhum fornecedor.</div>}
                </div>
            </div>

            {showRegister && <SupplierRegister user={user} onClose={() => setShowRegister(false)} onSaved={(newItem) => setSuppliers([newItem, ...suppliers])} />}
        </div>
    );
}