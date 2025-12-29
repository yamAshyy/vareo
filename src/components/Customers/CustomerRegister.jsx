import React, { useState } from "react";
import { supabase } from "../../supabase";
import "../Products/ProductRegister.css"; 

export default function CustomerRegister({ user, onClose, onSaved }) {
  // Alterado: Apenas name, phone e address
  const [formData, setFormData] = useState({ name: "", phone: "", address: "" });
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.from('customers').insert([{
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
         <div className="modal-header">
            <h2>Novo Cliente</h2>
         </div>
         <form onSubmit={handleSave} className="form-grid">
            <div className="form-group">
                <label>Nome do Cliente*</label>
                <input 
                    required 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})} 
                    placeholder="Ex: João Silva"
                />
            </div>
            
            <div className="form-group">
                <label>Número de Telefone</label>
                <input 
                    value={formData.phone} 
                    onChange={e => setFormData({...formData, phone: e.target.value})} 
                    placeholder="(00) 00000-0000"
                />
            </div>

            <div className="form-group">
                <label>Endereço</label>
                <input 
                    value={formData.address} 
                    onChange={e => setFormData({...formData, address: e.target.value})} 
                    placeholder="Rua, Bairro, Número..."
                />
            </div>

            <div className="btn-submit-container">
               <button type="submit" className="btn-save-custom" disabled={loading}>
                 {loading ? "SALVANDO..." : "CADASTRAR CLIENTE"}
               </button>
               <button type="button" onClick={onClose} className="btn-secondary" style={{marginTop:'10px', width:'100%', padding:'10px', border:'none', background:'transparent', cursor:'pointer', color:'#666'}}>
                 Cancelar
               </button>
            </div>
         </form>
      </div>
    </div>
  );
}