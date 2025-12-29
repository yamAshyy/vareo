import React, { useState } from "react";
import { supabase } from "../../supabase"; // 👈 Supabase
import "./OperatorsManager.css";

export default function OperatorDelete({ operator, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const handleConfirmDelete = async () => {
    setLoading(true);
    try {
      // DELETE no Supabase
      const { error } = await supabase
        .from('operators')
        .delete()
        .eq('id', operator.id);

      if (error) throw error;

      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      alert("Erro ao deletar.");
    }
    setLoading(false);
  };

  return (
    <div className="glass-overlay" onClick={onClose}>
      <div className="glass-box" onClick={(e) => e.stopPropagation()}>
        <div className="glass-header">
          <h2 style={{color: "#d32f2f"}}>Excluir Operador?</h2>
          <p>Esta ação não pode ser desfeita.</p>
        </div>

        <div style={{background: "#fff0f0", padding: "15px", borderRadius: "10px", color: "#d32f2f", fontSize: "14px"}}>
            Você está prestes a remover o acesso de: <br/>
            <strong>{operator.name}</strong>
        </div>

        <div className="modal-actions">
          <button className="btn-glass-cancel" onClick={onClose}>Cancelar</button>
          <button className="btn-glass-delete" onClick={handleConfirmDelete}>
            {loading ? "Excluindo..." : "Sim, Deletar"}
          </button>
        </div>
      </div>
    </div>
  );
}