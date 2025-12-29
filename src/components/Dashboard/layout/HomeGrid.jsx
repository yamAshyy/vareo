import React, { useEffect, useState } from 'react';
import { supabase } from '../../../supabase';
import { 
  AreaChart, Area, XAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

// Import correto do serviço
import { getDadosGraficoSemanal, getAtividadesRecentes } from "../../js/dataBase/dashboardService";

export default function HomeGrid({ user, actions }) {
    
    // Estados para dados reais
    const [chartData, setChartData] = useState([]);
    const [recentActivity, setRecentActivity] = useState([]);
    
    // Estados do estoque
    const [lowStockProducts, setLowStockProducts] = useState([]);
    const [loadingStock, setLoadingStock] = useState(true);

    // 1. CARREGAR DADOS DO DASHBOARD
    useEffect(() => {
        async function loadDashboard() {
            if (!user) return;
            try {
                const dadosGrafico = await getDadosGraficoSemanal(user.id);
                setChartData(dadosGrafico);

                const atividades = await getAtividadesRecentes(user.id);
                setRecentActivity(atividades);

            } catch (error) {
                console.error("Erro dashboard:", error);
            }
        }
        loadDashboard();
    }, [user]);

    // 2. CARREGAR ESTOQUE BAIXO (COM ORDENAÇÃO CORRIGIDA)
    useEffect(() => {
        async function fetchLowStock() {
            if (!user) return;
            try {
                const { data, error } = await supabase
                    .from('products')
                    .select('id, name, stock, unit') 
                    .eq('user_id', user.id)
                    .lt('stock', 10) 
                    // MUDANÇA AQUI: Ordena pelo estoque ascendente (0 aparece primeiro)
                    .order('stock', { ascending: true }) 
                    .limit(5); 

                if (error) throw error;
                setLowStockProducts(data || []);
            } catch (err) {
                console.error("Erro ao buscar estoque baixo:", err);
            } finally {
                setLoadingStock(false);
            }
        }
        fetchLowStock();
    }, [user]);

    // Formatador de hora
    const formatTime = (isoString) => {
        if (!isoString) return '--:--';
        const date = new Date(isoString);
        return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="home-layout-container">
            
            {/* 1. GRÁFICO (DESIGN ORIGINAL - ROXO/RETO) */}
            <div className="card-panel chart-full-width">
                <div style={{marginBottom: '10px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div>
                        <h3 style={{color:'#3c3c3cff'}}>Fluxo de Vendas</h3>
                        <span style={{fontSize:'0.9rem', color:'#3c3c3cff'}}>Visão semanal da loja</span>
                    </div>
                    <div style={{padding:'8px', cursor:'pointer', color:'#9ca3af'}}>
                        <i className="fa-solid fa-ellipsis"></i>
                    </div>
                </div>
                
                <div style={{ width: '100%', height: '320px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorVendasOriginal" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4}/>
                                    <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                            
                            <XAxis 
                                dataKey="dia" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#9ca3af', fontSize: 12}} 
                                dy={10}
                                padding={{ left: 10, right: 10 }}
                            />
                            
                            <Tooltip 
                                formatter={(value) => [`R$ ${value.toFixed(2)}`, 'Vendas']}
                                contentStyle={{ 
                                    backgroundColor: '#fff',
                                    borderRadius: '12px', 
                                    border: 'none', 
                                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                                    color: '#333'
                                }}
                                itemStyle={{ color: '#6366f1' }}
                                cursor={{ stroke: '#c7d2fe', strokeWidth: 2 }}
                            />
                            
                            <Area 
                                type="linear" 
                                dataKey="total" 
                                stroke="#6366f1"
                                strokeWidth={4} 
                                fillOpacity={1} 
                                fill="url(#colorVendasOriginal)" 
                                activeDot={{ r: 6, strokeWidth: 0, fill: '#4f46e5' }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 2. LINHA DE BAIXO */}
            <div className="bottom-row">
                
                {/* LADO ESQUERDO: ESTOQUE (ORDENADO 0 PRIMEIRO) */}
                <div className="card-panel half-panel">
                    <div style={{display:'flex', justifyContent:'space-between', marginBottom:'15px'}}>
                        <h3 style={{color:'#3c3c3cff'}}>Estoque Crítico</h3>
                        <div style={{background:'#f3f4f6', padding:'5px 10px', borderRadius:'8px', cursor:'pointer'}} onClick={actions.onOpenProducts}>
                           <i className="fa-solid fa-arrow-right" style={{color:'#666', fontSize:'0.8rem'}}></i>
                        </div>
                    </div>

                    <div style={{display:'flex', flexDirection:'column', gap:'5px', overflowY:'auto', maxHeight:'250px', paddingRight:'5px'}}>
                        {loadingStock ? (
                            <span style={{color: '#999', fontSize:'0.9rem'}}>Carregando estoque...</span>
                        ) : lowStockProducts.length === 0 ? (
                            <span style={{color: '#999', fontSize:'0.9rem'}}>Tudo certo! Nenhum produto acabando.</span>
                        ) : (
                            lowStockProducts.map((prod) => (
                                <div key={prod.id} className="list-row">
                                    <div>
                                        <div style={{fontWeight:'600', color:'#374151', fontSize:'0.95rem'}}>{prod.name}</div>
                                        <div style={{fontSize:'0.8rem', color:'#9ca3af'}}>ID: {prod.id}</div>
                                    </div>
                                    <span className={`badge-status ${prod.stock <= 0 ? 'bg-red' : 'bg-yellow'}`}>
                                        {prod.stock <= 0 ? 'Esgotado' : `${prod.stock} ${prod.unit || 'un'}.`}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* LADO DIREITO: ATIVIDADE RECENTE (LIMITADO A 5) */}
                <div className="card-panel half-panel">
                    <h3 style={{color:'#3c3c3cff'}}>Atividade Recente</h3>
                    <div style={{display:'flex', flexDirection:'column', marginTop:'15px', gap:'10px'}}>
                        
                        {recentActivity.length === 0 ? (
                            <span style={{color: '#999', fontSize:'0.9rem'}}>Nenhuma atividade recente.</span>
                        ) : (
                            recentActivity.map((item) => (
                                <div key={item.id} className="list-row">
                                    <div>
                                        <div style={{fontWeight:'600', color:'#374151'}}>
                                            {item.titulo} 
                                            {item.valor && ` - R$ ${item.valor.toFixed(2).replace('.', ',')}`}
                                        </div>
                                        <div style={{fontSize:'0.8rem', color:'#9ca3af'}}>
                                            {formatTime(item.data)} • {item.tipo === 'VENDA' ? 'Venda' : 'Sistema'}
                                        </div>
                                    </div>
                                    <div style={{width:'10px', height:'10px', borderRadius:'50%', background: item.cor}}></div>
                                </div>
                            ))
                        )}

                    </div>
                </div>

            </div>
        </div>
    );
}