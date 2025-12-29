import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import '../Sales/sales.css';
import PromotionRegister from './PromotionRegister'; // Importa o modal

export default function PromotionsScreen() {
    const [promos, setPromos] = useState([]);
    const [showRegister, setShowRegister] = useState(false);
    const [user, setUser] = useState(null);
    
    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser();
            if(!user) return;
            setUser(user);
            const { data } = await supabase.from('promotions').select('*').eq('user_id', user.id).order('created_at', {ascending: false});
            setPromos(data || []);
        }
        load();
    }, []);

    // Função para deletar (extra)
    const handleDelete = async (id) => {
        if(!window.confirm("Apagar promoção?")) return;
        await supabase.from('promotions').delete().eq('id', id);
        setPromos(promos.filter(p => p.id !== id));
    };

    return (
        <div className="sales-container">
            <div className="sales-header">
                <div className="sales-title">
                    <h1>Promoções & Ofertas</h1>
                    <div className="sales-subtitle"><i className="fa-solid fa-tags"></i> Campanhas ativas</div>
                </div>
                <button className="btn-new-product" style={{background:'#db2777'}} onClick={() => setShowRegister(true)}>
                    <i className="fa-solid fa-plus"></i> Criar Oferta
                </button>
            </div>

            <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:'20px'}}>
                {promos.length === 0 && <span style={{color:'#999', padding:'20px'}}>Nenhuma campanha criada.</span>}
                
                {promos.map(p => (
                    <div key={p.id} style={{border:'1px solid #e2e8f0', borderRadius:'12px', padding:'20px', background: p.active ? '#fff' : '#f9fafb', position:'relative', overflow:'hidden', boxShadow:'0 2px 5px rgba(0,0,0,0.02)'}}>
                        {/* Badge de Status */}
                        {p.active ? 
                           <div style={{position:'absolute', top:0, right:0, background:'#16a34a', color:'#fff', padding:'5px 15px', fontSize:'11px', fontWeight:'700', borderBottomLeftRadius:'10px'}}>ATIVA</div>
                           :
                           <div style={{position:'absolute', top:0, right:0, background:'#94a3b8', color:'#fff', padding:'5px 15px', fontSize:'11px', fontWeight:'700', borderBottomLeftRadius:'10px'}}>INATIVA</div>
                        }
                        
                        <div style={{paddingRight:'40px'}}>
                            <h3 style={{margin:'0 0 5px 0', color:'#333', fontSize:'1.1rem'}}>{p.title}</h3>
                            <p style={{color:'#64748b', fontSize:'13px', margin:0, minHeight:'40px'}}>{p.description || "Sem descrição"}</p>
                        </div>

                        <div style={{marginTop:'15px', paddingTop:'15px', borderTop:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:'12px', color:'#334155'}}>
                            <span><i className="fa-regular fa-calendar"></i> Até {p.end_date ? new Date(p.end_date).toLocaleDateString() : 'Indefinido'}</span>
                            <button onClick={() => handleDelete(p.id)} style={{border:'none', background:'transparent', color:'#ef4444', cursor:'pointer'}}><i className="fa-solid fa-trash"></i></button>
                        </div>
                    </div>
                ))}
            </div>

            {showRegister && <PromotionRegister user={user} onClose={() => setShowRegister(false)} onSaved={(newItem) => setPromos([newItem, ...promos])} />}
        </div>
    );
}