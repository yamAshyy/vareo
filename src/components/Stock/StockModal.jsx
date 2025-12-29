import React, { useState, useEffect } from "react";
import { supabase } from "../../supabase";
import "../Products/ProductRegister.css";

export default function StockModal({ user, onClose, onSaved }) {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({ product_id: "", type: "entrada", quantity: 1, reason: "" });
  const [loading, setLoading] = useState(false);

  // Carrega produtos para o Select
  useEffect(() => {
    async function loadProducts() {
        const { data } = await supabase.from('products').select('id, name').eq('user_id', user.id);
        setProducts(data || []);
    }
    loadProducts();
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.product_id) return alert("Selecione um produto!");
    
    setLoading(true);
    try {
      // 1. Registra o movimento
      const { data, error } = await supabase.from('stock_movements').insert([{
          user_id: user.id,
          product_id: formData.product_id,
          type: formData.type,
          quantity: formData.quantity,
          reason: formData.reason,
          operator_name: 'Admin' // Poderia pegar do user metadata
      }]).select(`*, products(name)`).single();

      if (error) throw error;

      // 2. Atualiza o estoque do produto (Lógica simples: soma ou subtrai)
      // Nota: Em produção idealmente usa-se uma RPC (função SQL), mas aqui faremos via JS
      // Primeiro buscamos o estoque atual
      const { data: prodData } = await supabase.from('products').select('stock').eq('id', formData.product_id).single();
      let newStock = prodData.stock;
      
      if (formData.type === 'entrada') newStock += parseInt(formData.quantity);
      else newStock -= parseInt(formData.quantity);

      await supabase.from('products').update({ stock: newStock }).eq('id', formData.product_id);

      onSaved(data);
      onClose();
    } catch (error) {
      alert("Erro: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-overlay">
      <div className="register-modal-box" style={{maxWidth:'500px'}}>
         <div className="modal-header"><h2>Movimentar Estoque</h2></div>
         <form onSubmit={handleSave} className="form-grid">
            <div className="form-group">
                <label>Produto*</label>
                <select required value={formData.product_id} onChange={e => setFormData({...formData, product_id: e.target.value})}>
                    <option value="">Selecione...</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
            </div>
            <div className="form-row">
                <div className="form-group col-fill">
                    <label>Tipo</label>
                    <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                        <option value="entrada">Entrada (+)</option>
                        <option value="saida">Saída (-)</option>
                        <option value="ajuste">Ajuste/Perda (-)</option>
                    </select>
                </div>
                <div className="form-group col-fill">
                    <label>Quantidade</label>
                    <input type="number" min="1" required value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} />
                </div>
            </div>
            <div className="form-group">
                <label>Motivo (Opcional)</label>
                <input placeholder="Ex: Compra nova, validade vencida..." value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} />
            </div>
            <div className="btn-submit-container">
               <button type="submit" className="btn-save-custom" disabled={loading}>{loading ? "..." : "CONFIRMAR"}</button>
               <button type="button" onClick={onClose} className="btn-secondary" style={{marginTop:'10px', width:'100%', border:'none', background:'transparent', cursor:'pointer'}}>Cancelar</button>
            </div>
         </form>
      </div>
    </div>
  );
}