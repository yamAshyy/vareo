import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import '../Customers/customers.css';
import CustomerRegister from './CustomerRegister';

export default function CustomersScreen() {
    const [customers, setCustomers] = useState([]);
    const [showRegister, setShowRegister] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser();
            if(user) {
                setUser(user);
                const { data } = await supabase.from('customers').select('*').eq('user_id', user.id);
                setCustomers(data || []);
            }
        }
        load();
    }, []);

    const handleSaved = (newCustomer) => {
        setCustomers([newCustomer, ...customers]);
    };

    return (
        <div className="customers-container">
            <div className="sales-header">
                <div className="sales-title">
                    <h1>Meus Clientes</h1>
                    <div className="sales-subtitle"><i className="fa-solid fa-users"></i> Gestão de fidelidade</div>
                </div>
                <div className="header-actions-cust">
                    <button className="btn-new-cust" onClick={() => setShowRegister(true)}>
                        <i className="fa-solid fa-user-plus"></i> Novo Cliente
                    </button>
                </div>
            </div>

            <div className="cust-grid">
                {customers.length === 0 && <span style={{color:'#999', padding:'20px'}}>Nenhum cliente cadastrado.</span>}
                
                {customers.map((c, i) => (
                    <div key={i} className="cust-card">
                        <div style={{display:'flex', gap:'15px', alignItems:'center'}}>
                            <div className="cust-avatar">{c.name.charAt(0).toUpperCase()}</div>
                            <div className="cust-info">
                                <h3>{c.name}</h3>
                                {/* Mostra apenas o telefone agora */}
                                <span>{c.phone || 'Sem telefone'}</span>
                            </div>
                        </div>
                        <div className="cust-stats">
                            <div className="c-stat-item">
                                <span>Endereço</span>
                                {/* Mostra o endereço no lugar do CPF */}
                                <b>{c.address || '-'}</b>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {showRegister && (
                <CustomerRegister 
                    user={user} 
                    onClose={() => setShowRegister(false)} 
                    onSaved={handleSaved} 
                />
            )}
        </div>
    );
}