import React, { useState } from "react";
import { supabase } from "../../supabase";
import "../Products/ProductRegister.css"; // Reusa o CSS do modal

export default function PromotionRegister({ user, onClose, onSaved }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    start_date: "",
    end_date: "",
    active: true
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.from('promotions').insert([{
          user_id: user.id,
          ...formData
      }]).select().single();

      if (error) throw error;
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
         <div className="modal-header"><h2>Nova Promoção</h2></div>
         <form onSubmit={handleSave} className="form-grid">
            <div className="form-group">
                <label>Título da Oferta*</label>
                <input required placeholder="Ex: Leve 3 Pague 2" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
            </div>
            
            <div className="form-group">
                <label>Descrição / Regras</label>
                <input placeholder="Ex: Válido para Coca Cola 2L" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            </div>

            <div className="form-row">
                <div className="form-group col-fill">
                    <label>Início</label>
                    <input type="date" value={formData.start_date} onChange={e => setFormData({...formData, start_date: e.target.value})} />
                </div>
                <div className="form-group col-fill">
                    <label>Fim</label>
                    <input type="date" value={formData.end_date} onChange={e => setFormData({...formData, end_date: e.target.value})} />
                </div>
            </div>

            <div className="checkbox-row" style={{marginTop:'15px'}}>
                <label className="checkbox-item">
                    <input type="checkbox" checked={formData.active} onChange={e => setFormData({...formData, active: e.target.checked})} />
                    Promoção Ativa
                </label>
            </div>

            <div className="btn-submit-container">
               <button type="submit" className="btn-save-custom" disabled={loading}>{loading ? "..." : "CRIAR OFERTA"}</button>
               <button type="button" onClick={onClose} className="btn-secondary" style={{marginTop:'10px', width:'100%', border:'none', background:'transparent', cursor:'pointer'}}>Cancelar</button>
            </div>
         </form>
      </div>
    </div>
  );
}