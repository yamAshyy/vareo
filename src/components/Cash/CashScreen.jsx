import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import '../Sales/sales.css';

export default function CashScreen() {
    const [sessions, setSessions] = useState([]);

    useEffect(() => {
        async function fetchSessions() {
            const { data: { user } } = await supabase.auth.getUser();
            if(!user) return;
            
            // Busca as sessões e tenta trazer o nome do operador se houver relação
            const { data, error } = await supabase
                .from('sessions')
                .select(`*, operators(name)`) 
                .eq('user_id', user.id)
                .order('opening_date', { ascending: false });

            if(!error) setSessions(data || []);
        }
        fetchSessions();
    }, []);

    const formatMoney = (val) => val ? `R$ ${parseFloat(val).toFixed(2)}` : '-';
    const formatDate = (d) => d ? new Date(d).toLocaleString() : '-';

    return (
        <div className="sales-container">
            <div className="sales-header">
                <div className="sales-title">
                    <h1>Gestão de Caixas</h1>
                    <div className="sales-subtitle"><i className="fa-solid fa-cash-register"></i> Histórico de sessões</div>
                </div>
            </div>
            
            <div className="sales-list">
                <div className="sales-row-header">
                    <div style={{width:'180px'}}>Abertura</div>
                    <div style={{flex:1}}>Operador</div>
                    <div style={{width:'100px'}}>Status</div>
                    <div style={{width:'120px', textAlign:'right'}}>Inicial</div>
                    <div style={{width:'120px', textAlign:'right'}}>Final</div>
                </div>
                <div className="sales-body">
                    {sessions.map((h) => (
                        <div key={h.id} className="sales-row">
                            <div style={{width:'180px', color:'#334155', fontSize:'0.9rem'}}>{formatDate(h.opening_date)}</div>
                            <div style={{flex:1, color:'#64748b', fontWeight:'600'}}>
                                {h.operators?.name || `Operador #${h.operator_id}`}
                            </div>
                            <div style={{width:'100px'}}>
                                <span className={`badge-sale ${h.status === 'open' ? 'paid' : 'cancel'}`}>
                                    {h.status === 'open' ? 'Aberto' : 'Fechado'}
                                </span>
                            </div>
                            <div style={{width:'120px', textAlign:'right', color:'#64748b'}}>{formatMoney(h.opening_value)}</div>
                            <div style={{width:'120px', textAlign:'right', fontWeight:'700', color:'#1e293b'}}>
                                {formatMoney(h.closing_value)}
                            </div>
                        </div>
                    ))}
                    {sessions.length === 0 && <div style={{padding:'20px'}}>Nenhum caixa aberto registrado.</div>}
                </div>
            </div>
        </div>
    );
}