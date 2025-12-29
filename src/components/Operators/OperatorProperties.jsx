import React from "react";
import "./OperatorsManager.css";

export default function OperatorProperties({ operator, onClose }) {
  
  // Formatador de Data para Supabase (ISO String)
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (isNaN(date)) return "Data inválida";
    return date.toLocaleDateString("pt-BR") + " às " + date.toLocaleTimeString("pt-BR");
  };

  return (
    <div className="glass-overlay" onClick={onClose}>
      <div className="glass-box" onClick={(e) => e.stopPropagation()}>
        <div className="glass-header">
          <h2>Propriedades</h2>
          <p>Detalhes técnicos do registro</p>
        </div>

        <div style={{ margin: "10px 0" }}>
          <div className="prop-row">
            <span className="prop-label">ID do Sistema:</span>
            <span className="prop-value" style={{fontSize: "11px"}}>{operator.id}</span>
          </div>
          
          <div className="prop-row">
            <span className="prop-label">Nome:</span>
            <span className="prop-value">{operator.name}</span>
          </div>

          <div className="prop-row">
            <span className="prop-label">Senha Atual:</span>
            {/* Exibe o password (que foi mapeado de pin_password no Manager) */}
            <span className="prop-value">{operator.password}</span>
          </div>

          <div className="prop-row" style={{border: "none"}}>
            <span className="prop-label">Criado em:</span>
            {/* Supabase usa created_at ou createdAt? Geralmente é snake_case no banco. 
                Vou tentar ler ambos para garantir */}
            <span className="prop-value">{formatDate(operator.created_at || operator.createdAt)}</span>
          </div>
        </div>

        <button className="btn-glass-save" onClick={onClose} style={{width: "100%"}}>
          Fechar
        </button>
      </div>
    </div>
  );
}