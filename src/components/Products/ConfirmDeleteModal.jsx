import React from "react";
import "./ProductRegister.css"; // Reusa os estilos do modal

export default function ConfirmDeleteModal({ product, onClose, onConfirm }) {
  if (!product) return null;

  return (
    <div className="register-overlay">
      <div className="register-modal-box" style={{ maxWidth: '400px', textAlign: 'center' }}>
        
        {/* Ícone de alerta ou lixeira */}
        <div style={{ fontSize: '40px', marginBottom: '15px' }}>🗑️</div>

        <h2 style={{ color: '#333', marginBottom: '10px' }}>Excluir Produto?</h2>
        
        <p style={{ color: '#666', fontSize: '15px', lineHeight: '1.5' }}>
          Tem certeza que deseja apagar <strong>{product.Descricao}</strong>?<br/>
          Essa ação não pode ser desfeita.
        </p>

        <div style={{ display: 'flex', gap: '10px', marginTop: '25px', justifyContent: 'center' }}>
          {/* Botão Cancelar */}
          <button 
            onClick={onClose}
            style={{
              padding: '10px 20px',
              borderRadius: '50px',
              border: '1px solid #ccc',
              background: 'transparent',
              cursor: 'pointer',
              fontWeight: '600',
              color: '#555'
            }}
          >
            Cancelar
          </button>

          {/* Botão Deletar (Vermelho) */}
          <button 
            onClick={onConfirm}
            style={{
              padding: '10px 25px',
              borderRadius: '50px',
              border: 'none',
              background: '#d32f2f',
              color: 'white',
              cursor: 'pointer',
              fontWeight: '600',
              boxShadow: '0 4px 10px rgba(211, 47, 47, 0.3)'
            }}
          >
            Sim, Deletar
          </button>
        </div>

      </div>
    </div>
  );
}