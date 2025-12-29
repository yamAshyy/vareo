import React from 'react';
import { AreaChart, Area, XAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './reports.css';

export default function ReportsScreen() {
    const data = [
      { name: 'Seg', vendas: 4000 }, { name: 'Ter', vendas: 3000 },
      { name: 'Qua', vendas: 2000 }, { name: 'Qui', vendas: 2780 },
      { name: 'Sex', vendas: 1890 }, { name: 'Sáb', vendas: 2390 }, { name: 'Dom', vendas: 3490 },
    ];

    return (
        <div className="reports-container">
            <div className="sales-header">
                <div className="sales-title">
                    <h1>Relatórios Gerenciais</h1>
                    <div className="sales-subtitle">Análise de performance</div>
                </div>
            </div>

            <div className="reports-grid">
                {/* Gráfico Grande */}
                <div className="report-card">
                    <div className="chart-header">
                        <h3>Faturamento Semanal</h3>
                        <select style={{border:'1px solid #ddd', padding:'5px', borderRadius:'6px'}}>
                            <option>Últimos 7 dias</option>
                            <option>Este Mês</option>
                        </select>
                    </div>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <AreaChart data={data}>
                                <defs>
                                    <linearGradient id="colorVendas" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#818cf8" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill:'#94a3b8'}} />
                                <Tooltip contentStyle={{borderRadius:'10px', border:'none', boxShadow:'0 5px 15px rgba(0,0,0,0.1)'}} />
                                <Area type="monotone" dataKey="vendas" stroke="#4f46e5" fillOpacity={1} fill="url(#colorVendas)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Top Produtos */}
                <div className="report-card">
                    <div className="chart-header">
                        <h3>Top Produtos</h3>
                    </div>
                    <div className="top-prod-list">
                        <div className="top-item">
                            <div style={{display:'flex', alignItems:'center'}}>
                                <span className="rank-num">1</span>
                                <span className="prod-name">Coca Cola 2L</span>
                            </div>
                            <span className="prod-val">145 un.</span>
                        </div>
                        <div className="top-item">
                            <div style={{display:'flex', alignItems:'center'}}>
                                <span className="rank-num">2</span>
                                <span className="prod-name">Pão Francês</span>
                            </div>
                            <span className="prod-val">98 kg</span>
                        </div>
                        <div className="top-item">
                            <div style={{display:'flex', alignItems:'center'}}>
                                <span className="rank-num">3</span>
                                <span className="prod-name">Queijo Mussarela</span>
                            </div>
                            <span className="prod-val">45 kg</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}