import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import '../Sales/sales.css';
import UserRegister from './UserRegister'; // Importa o modal

export default function UsersScreen() {
    const [users, setUsers] = useState([]);
    const [showRegister, setShowRegister] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        async function fetchOperators() {
            const { data: { user } } = await supabase.auth.getUser();
            if(!user) return;
            setCurrentUser(user);
            
            const { data } = await supabase
                .from('operators')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });
            
            setUsers(data || []);
        }
        fetchOperators();
    }, []);

    const handleDelete = async (id) => {
        if(!window.confirm("Remover este usuário?")) return;
        await supabase.from('operators').delete().eq('id', id);
        setUsers(users.filter(u => u.id !== id));
    };

    return (
        <div className="sales-container">
            <div className="sales-header">
                <div className="sales-title">
                    <h1>Usuários & Permissões</h1>
                    <div className="sales-subtitle"><i className="fa-solid fa-user-shield"></i> Operadores do sistema</div>
                </div>
                <button className="btn-new-product" onClick={() => setShowRegister(true)}>
                    <i className="fa-solid fa-user-plus"></i> Novo Usuário
                </button>
            </div>
            
            <div className="sales-list">
                <div className="sales-row-header">
                    <div style={{flex:1}}>Nome</div>
                    <div style={{flex:1}}>Nível Acesso</div>
                    <div style={{width:'150px'}}>Criado em</div>
                    <div style={{width:'80px'}}>Ações</div>
                </div>
                <div className="sales-body">
                    {users.length === 0 && <div style={{padding:'20px', color:'#999'}}>Nenhum operador extra cadastrado.</div>}

                    {users.map((u) => (
                        <div key={u.id} className="sales-row">
                            <div style={{flex:1, display:'flex', alignItems:'center', gap:'10px'}}>
                                <div style={{width:'32px', height:'32px', borderRadius:'50%', background:'#e0e7ff', color:'#4338ca', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'14px', fontWeight:'700'}}>
                                    {u.name?.charAt(0).toUpperCase()}
                                </div>
                                <span style={{fontWeight:'600', color:'#334155'}}>{u.name}</span>
                            </div>
                            <div style={{flex:1}}>
                                <span className={`badge-sale ${u.access_level === 'Gerente' ? 'paid' : u.access_level === 'Estoquista' ? 'pending' : 'cancel'}`} style={{background: u.access_level === 'Operador' ? '#f1f5f9' : '', color: u.access_level === 'Operador' ? '#475569' : ''}}>
                                    {u.access_level || 'Operador'}
                                </span>
                            </div>
                            <div style={{width:'150px', fontSize:'0.9rem', color:'#64748b'}}>
                                {u.created_at ? new Date(u.created_at).toLocaleDateString() : '-'}
                            </div>
                            <div style={{width:'80px', color:'#94a3b8'}}>
                                <button onClick={() => handleDelete(u.id)} style={{border:'none', background:'transparent', color:'#ef4444', cursor:'pointer', padding:'5px'}}>
                                    <i className="fa-solid fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {showRegister && <UserRegister user={currentUser} onClose={() => setShowRegister(false)} onSaved={(newItem) => setUsers([newItem, ...users])} />}
        </div>
    );
}