import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import '../Sales/sales.css';
import StockModal from './StockModal'; // Importa o modal

export default function StockScreen() {
    const [movements, setMovements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        async function fetchMovements() {
            const { data: { user } } = await supabase.auth.getUser();
            if(!user) return;
            setUser(user);

            const { data } = await supabase
                .from('stock_movements')
                .select(`*, products (name)`)
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            setMovements(data || []);
            setLoading(false);
        }
        fetchMovements();
    }, []);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString('pt-BR', { day: '2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' });
    };

    return (
        <div className="sales-container">
            <div className="sales-header">
                <div className="sales-title">
                    <h1>Controle de Estoque</h1>
                    <div className="sales-subtitle"><i className="fa-solid fa-boxes-stacked"></i> Histórico de movimentações</div>
                </div>
                <button className="btn-toolbar" onClick={() => setShowModal(true)}>
                    <i className="fa-solid fa-plus"></i> Nova Movimentação
                </button>
            </div>
            
            <div className="sales-list">
                <div className="sales-row-header">
                    <div style={{flex:1}}>Produto</div>
                    <div style={{width:'100px'}}>Tipo</div>
                    <div style={{width:'100px'}}>Qtd.</div>
                    <div style={{width:'150px'}}>Data</div>
                    <div style={{width:'120px'}}>Responsável</div>
                </div>
                <div className="sales-body">
                    {loading ? <div style={{padding:'20px'}}>Carregando...</div> : movements.map((m) => (
                        <div key={m.id} className="sales-row">
                            <div style={{flex:1, fontWeight:'600', color:'#334155'}}>{m.products?.name || 'Produto Excluído'}</div>
                            <div style={{width:'100px'}}>
                                <span className={`badge-sale ${m.type === 'entrada' ? 'paid' : 'cancel'}`}>{m.type?.toUpperCase()}</span>
                            </div>
                            <div style={{width:'100px', fontWeight:'700', color: m.type==='entrada' ? '#16a34a' : '#dc2626'}}>
                                {m.type === 'entrada' ? '+' : '-'}{m.quantity}
                            </div>
                            <div style={{width:'150px', fontSize:'0.9rem', color:'#64748b'}}>{formatDate(m.created_at)}</div>
                            <div style={{width:'120px', fontSize:'0.9rem'}}>{m.operator_name || 'Sistema'}</div>
                        </div>
                    ))}
                </div>
            </div>

            {showModal && <StockModal user={user} onClose={() => setShowModal(false)} onSaved={(newItem) => {
                // Recarrega tudo para garantir nomes corretos ou adiciona manualmente
                setMovements([newItem, ...movements]); 
            }} />}
        </div>
    );
}