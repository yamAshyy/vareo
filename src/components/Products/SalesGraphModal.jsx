import React from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import "./ProductRegister.css"; 

export default function SalesGraphModal({ data, productName, totalSold, totalCancelled, onClose }) {
  
  // Cores do sistema
  const COLOR_SOLD = "#4e91fc"; // Azul
  const COLOR_CANCEL = "#ff6b6b"; // Vermelho

  // Dados para o Gráfico de Pizza (Circulo)
  const pieData = [
    { name: 'Vendidos', value: totalSold },
    { name: 'Cancelados', value: totalCancelled }
  ];

  const PIE_COLORS = [COLOR_SOLD, COLOR_CANCEL];

  return (
    <div className="register-overlay">
      <div className="register-modal-box" style={{ maxWidth: '900px', padding: '30px', maxHeight: '95vh', overflowY: 'auto' }}>
        
        {/* CABEÇALHO */}
        <div style={{ marginBottom: '25px', borderBottom: '1px solid #eee', paddingBottom: '15px' }}>
            <h2 style={{ fontSize: '22px', margin: 0, color: '#333' }}>Relatório de Desempenho</h2>
            <span className="subtitle" style={{fontSize: '14px', marginTop:'5px'}}>PRODUTO: {productName}</span>
        </div>

        {/* 1. CARDS DE TOTAIS (EM CIMA) */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
            {/* Card Vendas */}
            <div style={{ 
                flex: 1, padding: '20px', borderRadius: '12px', 
                background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                boxShadow: '0 4px 15px rgba(78, 145, 252, 0.15)'
            }}>
                <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#1565c0', textTransform: 'uppercase' }}>
                    Total Vendido
                </span>
                <div style={{ fontSize: '32px', fontWeight: '800', color: '#0d47a1', marginTop: '5px' }}>
                    {totalSold} <span style={{fontSize: '14px'}}>un</span>
                </div>
            </div>

            {/* Card Cancelados */}
            <div style={{ 
                flex: 1, padding: '20px', borderRadius: '12px', 
                background: 'linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)',
                boxShadow: '0 4px 15px rgba(255, 107, 107, 0.15)'
            }}>
                <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#c62828', textTransform: 'uppercase' }}>
                    Total Cancelado
                </span>
                <div style={{ fontSize: '32px', fontWeight: '800', color: '#b71c1c', marginTop: '5px' }}>
                    {totalCancelled} <span style={{fontSize: '14px'}}>un</span>
                </div>
            </div>
        </div>

        {/* 2. ÁREA DOS GRÁFICOS */}
        <div style={{ display: 'flex', gap: '20px', height: '350px' }}>
            
            {/* GRÁFICO DE ÁREA (HISTÓRICO) */}
            <div style={{ flex: 2, background: '#fff', borderRadius: '12px', padding: '15px', border: '1px solid #f0f0f0' }}>
                <h4 style={{ margin: '0 0 15px 0', color: '#666', fontSize: '14px' }}>Evolução Diária</h4>
                <ResponsiveContainer width="100%" height="90%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorVendas" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={COLOR_SOLD} stopOpacity={0.3}/>
                                <stop offset="95%" stopColor={COLOR_SOLD} stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                        <XAxis dataKey="date" tick={{fontSize: 10}} axisLine={false} tickLine={false} dy={10} />
                        <YAxis tick={{fontSize: 10}} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }} />
                        <Area type="monotone" dataKey="quantity" stroke={COLOR_SOLD} strokeWidth={3} fillOpacity={1} fill="url(#colorVendas)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* GRÁFICO DE PIZZA (CÍRCULO) */}
            <div style={{ flex: 1, background: '#fff', borderRadius: '12px', padding: '15px', border: '1px solid #f0f0f0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#666', fontSize: '14px' }}>Proporção</h4>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* BOTÃO FECHAR */}
        <div style={{ marginTop: '30px', textAlign: 'center' }}>
            <button onClick={onClose} className="btn-save-custom" style={{ width: 'auto', padding: '12px 50px', backgroundColor: '#eee', color: '#555' }}>
                Voltar
            </button>
        </div>

      </div>
    </div>
  );
}