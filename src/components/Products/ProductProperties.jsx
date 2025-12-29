import React, { useState, useEffect } from "react";
import { supabase } from "../../supabase";
import "./ProductRegister.css"; // Usa o CSS do modal, mas apenas para estrutura

// --- LÓGICA: Busca quantas vezes o produto foi vendido ---
export const buscarTotalVendido = async (produtoId) => {
    if (!produtoId) return 0;
    try {
        const { data, error } = await supabase
            .from('sale_items')
            .select('quantity')
            .eq('product_id', parseInt(produtoId));

        if (error) return 0;
        
        const total = data.reduce((acc, item) => acc + (item.quantity || 0), 0);
        return total;
    } catch (err) {
        return 0;
    }
};

// --- COMPONENTE VISUAL: Apenas Exibição (Sem inputs de edição) ---
export default function ProductProperties({ product, onClose }) {
    const [totalVendido, setTotalVendido] = useState(0);
    const [loading, setLoading] = useState(true);

    // Carrega dados extras ao abrir
    useEffect(() => {
        const carregarDados = async () => {
            if (product?.id) {
                setLoading(true);
                const total = await buscarTotalVendido(product.id);
                setTotalVendido(total);
                setLoading(false);
            }
        };
        carregarDados();
    }, [product]);

    // Fecha com ESC
    useEffect(() => {
        const handleEsc = (event) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    if (!product) return null;

    // --- CÁLCULOS FINANCEIROS ---
    const precoVenda = parseFloat(product.price || 0);
    const precoCusto = parseFloat(product.cost_price || 0);
    const lucro = precoVenda - precoCusto;
    // Evita divisão por zero
    const margem = precoCusto > 0 ? ((lucro / precoCusto) * 100).toFixed(1) : "100";

    // --- FORMATAÇÃO DE DATAS ---
    const formatarData = (dataString) => {
        if (!dataString) return "-";
        try {
            return new Date(dataString).toLocaleString('pt-BR', {
                day: '2-digit', month: '2-digit', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        } catch (e) {
            return dataString;
        }
    };

    // Estilos Inline para garantir visual limpo
    const cardStyle = {
        background: '#fff',
        border: '1px solid #e0e0e0',
        borderRadius: '8px',
        padding: '15px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
    };

    const labelStyle = {
        fontSize: '11px',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        color: '#888',
        marginBottom: '5px'
    };

    const valueStyle = {
        fontSize: '22px',
        fontWeight: '600',
        color: '#333'
    };

    return (
        <div className="register-overlay">
            <div className="register-modal-box" style={{ maxWidth: '650px', background: '#fcfcfc' }}>
                
                {/* --- CABEÇALHO --- */}
                <div className="modal-header" style={{ borderBottom: '1px solid #eee', paddingBottom: '15px', marginBottom: '20px' }}>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#222' }}>{product.name}</h2>
                    <div style={{ display: 'flex', gap: '15px', marginTop: '8px', fontSize: '13px', color: '#666' }}>
                        <span>ID Interno: <strong>{product.id}</strong></span>
                        <span>|</span>
                        <span>Cód: <strong>{product.code}</strong></span>
                        <span>|</span>
                        <span>Barras: <strong>{product.barcode || "Sem código"}</strong></span>
                    </div>
                </div>

                <div className="form-grid" style={{ overflowY: 'auto', maxHeight: '65vh', paddingRight: '5px' }}>
                    
                    {/* --- CARDS ESTATÍSTICOS (Estilo Limpo) --- */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginBottom: '25px' }}>
                        
                        {/* Estoque */}
                        <div style={cardStyle}>
                            <span style={labelStyle}>Estoque Atual</span>
                            <span style={valueStyle}>
                                {product.stock} <small style={{fontSize:'12px', color:'#999'}}>{product.unit}</small>
                            </span>
                        </div>

                        {/* Vendidos */}
                        <div style={cardStyle}>
                            <span style={labelStyle}>Total Vendido</span>
                            <span style={valueStyle}>
                                {loading ? "..." : totalVendido} <small style={{fontSize:'12px', color:'#999'}}>un</small>
                            </span>
                        </div>

                         {/* Preço */}
                         <div style={cardStyle}>
                            <span style={labelStyle}>Preço Venda</span>
                            <span style={valueStyle}>
                                R$ {precoVenda.toFixed(2)}
                            </span>
                        </div>
                    </div>

                    {/* --- BLOCO FINANCEIRO --- */}
                    <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: '8px', padding: '20px', marginBottom: '20px' }}>
                        <h4 style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#444', borderBottom:'1px solid #f0f0f0', paddingBottom:'10px' }}>
                            ANÁLISE FINANCEIRA
                        </h4>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', textAlign: 'center' }}>
                            <div>
                                <span style={{ display:'block', fontSize:'12px', color:'#888' }}>Custo</span>
                                <span style={{ fontWeight:'600', color:'#555' }}>R$ {precoCusto.toFixed(2)}</span>
                            </div>
                            <div style={{ borderLeft:'1px solid #eee', borderRight:'1px solid #eee' }}>
                                <span style={{ display:'block', fontSize:'12px', color:'#888' }}>Lucro Unitário</span>
                                <span style={{ fontWeight:'600', color: lucro >= 0 ? '#2e7d32' : '#d32f2f' }}>
                                    R$ {lucro.toFixed(2)}
                                </span>
                            </div>
                            <div>
                                <span style={{ display:'block', fontSize:'12px', color:'#888' }}>Margem</span>
                                <span style={{ fontWeight:'600', color:'#555' }}>{margem}%</span>
                            </div>
                        </div>
                    </div>

                    {/* --- LOG DO SISTEMA (Datas e Usuário) --- */}
                    <div style={{ background: '#f5f5f5', padding: '15px', borderRadius: '8px', fontSize: '12px', color: '#666' }}>
                        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'8px' }}>
                            <span><strong>Grupo:</strong> {product.group_name || "Geral"}</span>
                            <span><strong>Criado por (ID):</strong> {product.user_id ? product.user_id.slice(0, 8) + '...' : 'Sistema'}</span>
                        </div>
                        
                        <div style={{ borderTop: '1px solid #e0e0e0', paddingTop: '8px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px' }}>
                            <div>
                                <span style={{display:'block', marginBottom:'2px', color:'#888'}}>Data Criação:</span>
                                <strong style={{color:'#333'}}>{formatarData(product.created_at)}</strong>
                            </div>
                            <div>
                                <span style={{display:'block', marginBottom:'2px', color:'#888'}}>Última Edição:</span>
                                <strong style={{color:'#333'}}>{product.updated_at ? formatarData(product.updated_at) : "-"}</strong>
                            </div>
                        </div>
                    </div>

                    {/* --- RODAPÉ (Botão Fechar) --- */}
                    <div style={{ marginTop: '25px', display: 'flex', justifyContent: 'flex-end' }}>
                        <button 
                            onClick={onClose}
                            style={{
                                padding: '10px 30px',
                                borderRadius: '4px',
                                border: '1px solid #ccc',
                                background: '#fff',
                                color: '#333',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '13px',
                                transition: '0.2s'
                            }}
                            onMouseOver={(e) => e.target.style.background = '#f0f0f0'}
                            onMouseOut={(e) => e.target.style.background = '#fff'}
                        >
                            Fechar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}