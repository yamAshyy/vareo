import React, { useState } from "react";
import { supabase } from "../../supabase";
import "../Products/ProductRegister.css"; 

export default function SupplierRegister({ user, onClose, onSaved }) {
  const [formData, setFormData] = useState({ name: "", cnpj: "", phone: "" });
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.from('suppliers').insert([{
          user_id: user.id,
          ...formData,
          status: 'Ativo'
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
         <div className="modal-header"><h2>Novo Fornecedor</h2></div>
         <form onSubmit={handleSave} className="form-grid">
            <div className="form-group">
                <label>Razão Social / Nome*</label>
                <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            <div className="form-row">
                <div className="form-group col-fill">
                    <label>CNPJ</label>
                    <input value={formData.cnpj} onChange={e => setFormData({...formData, cnpj: e.target.value})} />
                </div>
                <div className="form-group col-fill">
                    <label>Telefone</label>
                    <input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
            </div>
            <div className="btn-submit-container">
               <button type="submit" className="btn-save-custom" disabled={loading}>{loading ? "..." : "SALVAR FORNECEDOR"}</button>
               <button type="button" onClick={onClose} className="btn-secondary" style={{marginTop:'10px', width:'100%', border:'none', background:'transparent', cursor:'pointer'}}>Cancelar</button>
            </div>
         </form>
      </div>
    </div>
  );
}