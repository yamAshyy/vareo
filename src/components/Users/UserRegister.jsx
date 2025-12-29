import React, { useState } from "react";
import { supabase } from "../../supabase";
import "../Products/ProductRegister.css"; 

export default function UserRegister({ user, onClose, onSaved }) {
  const [formData, setFormData] = useState({
    name: "",
    access_level: "Operador", // Padrão
    pin_password: ""
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.from('operators').insert([{
          user_id: user.id, // Dono da loja
          name: formData.name,
          access_level: formData.access_level,
          pin_password: formData.pin_password,
          created_at: new Date()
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
      <div className="register-modal-box" style={{maxWidth:'450px'}}>
         <div className="modal-header"><h2>Novo Usuário</h2></div>
         <form onSubmit={handleSave} className="form-grid">
            <div className="form-group">
                <label>Nome do Operador*</label>
                <input required placeholder="Ex: João Silva" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>

            <div className="form-group">
                <label>Nível de Acesso</label>
                <select value={formData.access_level} onChange={e => setFormData({...formData, access_level: e.target.value})}>
                    <option value="Operador">Operador (Vendas)</option>
                    <option value="Gerente">Gerente (Total)</option>
                    <option value="Estoquista">Estoquista (Produtos)</option>
                </select>
            </div>

            <div className="form-group">
                <label>Senha PIN (para login no PDV)</label>
                <input type="password" maxLength="6" placeholder="****" value={formData.pin_password} onChange={e => setFormData({...formData, pin_password: e.target.value})} />
            </div>

            <div className="btn-submit-container">
               <button type="submit" className="btn-save-custom" disabled={loading}>{loading ? "..." : "CADASTRAR USUÁRIO"}</button>
               <button type="button" onClick={onClose} className="btn-secondary" style={{marginTop:'10px', width:'100%', border:'none', background:'transparent', cursor:'pointer'}}>Cancelar</button>
            </div>
         </form>
      </div>
    </div>
  );
}