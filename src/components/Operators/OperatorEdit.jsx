import React, { useState, useEffect } from "react";
import { supabase } from "../../supabase"; // 👈 Supabase
import "./OperatorsManager.css";

export default function OperatorEdit({ operator, onClose, onSuccess }) {
  const [name, setName] = useState(operator.name);
  const [password, setPassword] = useState(operator.password); // Vem mapeado do Manager
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleEsc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  const handleSave = async () => {
    setLoading(true);
    try {
      // UPDATE no Supabase
      const { error } = await supabase
        .from('operators')
        .update({
            name: name,
            pin_password: password // 👈 Atualiza a coluna correta
        })
        .eq('id', operator.id); // Busca pelo ID do operador

      if (error) throw error;
      
      onSuccess(); 
      onClose();   
    } catch (error) {
      console.error(error);
      alert("Erro ao editar.");
    }
    setLoading(false);
  };

  return (
    <div className="glass-overlay" onClick={onClose}>
      <div className="glass-box" onClick={(e) => e.stopPropagation()}>
        <div className="glass-header">
          <h2>Editar Operador</h2>
          <p>Alterar dados de acesso</p>
        </div>

        <div className="modal-input-group">
          <label>Nome</label>
          <input 
            className="modal-input" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            autoFocus
          />
        </div>

        <div className="modal-input-group">
          <label>Senha</label>
          <input 
            className="modal-input" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
          />
        </div>

        <div className="modal-actions">
          <button className="btn-glass-cancel" onClick={onClose}>Cancelar</button>
          <button className="btn-glass-save" onClick={handleSave}>
            {loading ? "Salvando..." : "Salvar Alterações"}
          </button>
        </div>
      </div>
    </div>
  );
}