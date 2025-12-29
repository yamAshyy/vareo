import React, { useState, useEffect, useRef } from "react";
import { supabase } from "../../supabase"; // 👈 Supabase
import "./OperatorsManager.css";

import OperatorEdit from "./OperatorEdit";
import OperatorProperties from "./OperatorProperties";
import OperatorDelete from "./OperatorDelete";

export default function OperatorsManager({ onClose }) {
  const [operators, setOperators] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  
  const [activeAction, setActiveAction] = useState(null); 
  const [selectedOperator, setSelectedOperator] = useState(null); 

  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0 });

  const [newName, setNewName] = useState("");
  const [newPass, setNewPass] = useState("");
  const [user, setUser] = useState(null);

  // Carrega usuário e dados ao abrir
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
        if(user) {
            setUser(user);
            fetchOperators(user.id);
        }
    });
  }, []);

  // Fecha menu ao clicar fora e ESC
  useEffect(() => {
    const handleClick = () => setContextMenu({ ...contextMenu, visible: false });
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [contextMenu]);

  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === "Escape") {
        if (activeAction) setActiveAction(null);
        else if (showAddModal) setShowAddModal(false);
        else if (contextMenu.visible) setContextMenu({ ...contextMenu, visible: false });
        else onClose(); 
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose, showAddModal, contextMenu, activeAction]);

  // --- BUSCAR OPERADORES ---
  const fetchOperators = async (userId) => {
    const uid = userId || user?.id;
    if (!uid) return;

    try {
        const { data, error } = await supabase
            .from('operators')
            .select('*')
            .eq('user_id', uid);

        if(error) throw error;

        // TRUQUE: Mapeamos 'pin_password' do banco para 'password' para o React entender
        const mappedOperators = data.map(op => ({
            ...op,
            password: op.pin_password // 👈 Aqui está a correção do nome da coluna
        }));

        setOperators(mappedOperators);
    } catch (error) {
        console.error("Erro ao buscar:", error);
    }
  };

  // --- ADICIONAR OPERADOR ---
  const handleAdd = async () => {
    if (!newName || !newPass || !user) return;
    try {
        // Salva usando o nome correto da coluna: pin_password
        const { error } = await supabase
            .from('operators')
            .insert([{
                user_id: user.id,
                name: newName,
                pin_password: newPass, // 👈 Nome da coluna no Supabase
                created_at: new Date().toISOString()
            }]);

        if (error) throw error;

        setNewName(""); setNewPass(""); setShowAddModal(false); 
        fetchOperators(user.id);
    } catch (error) { 
        alert("Erro ao salvar: " + error.message); 
    }
  };

  // Lógica de Menu e Modais (Mantida igual)
  const handleContextMenu = (e, operator) => {
    e.preventDefault();
    setSelectedOperator(operator); 
    setContextMenu({ visible: true, x: e.clientX, y: e.clientY });
  };

  const openEdit = () => { setActiveAction("edit"); setContextMenu({ ...contextMenu, visible: false }); };
  const openProperties = () => { setActiveAction("properties"); setContextMenu({ ...contextMenu, visible: false }); };
  const openDelete = () => { setActiveAction("delete"); setContextMenu({ ...contextMenu, visible: false }); };
  
  const closeActionModal = () => {
    setActiveAction(null);
    setSelectedOperator(null);
  };

  return (
    <div className="manager-fullscreen">
      <div className="manager-container">
        
        <header className="manager-header">
            <div>
                <h1>Gestão de Equipe</h1>
                <span className="esc-hint">Botão direito para opções | ESC para sair</span>
            </div>
            <button className="btn-main-action" onClick={() => setShowAddModal(true)}>
                + Novo Operador
            </button>
        </header>

        <div className="operators-grid">
            {operators.map(op => (
                <div 
                    key={op.id} 
                    className="op-card"
                    onContextMenu={(e) => handleContextMenu(e, op)}
                >
                    <div className="op-avatar">{op.name.charAt(0).toUpperCase()}</div>
                    <div className="op-info">
                        <h3>{op.name}</h3>
                        {/* Exibe a senha que mapeamos acima */}
                        <span>Senha: {op.password}</span> 
                    </div>
                </div>
            ))}
             {operators.length === 0 && <div style={{textAlign:"center", color:"#999"}}>Nenhum operador encontrado.</div>}
        </div>

        {/* MENU DE CONTEXTO */}
        {contextMenu.visible && (
            <div className="custom-context-menu" style={{ top: contextMenu.y, left: contextMenu.x }}>
                <div className="menu-item" onClick={openEdit}>Editar</div>
                <div className="menu-item" onClick={openProperties}>Propriedades</div>
                <div className="menu-divider"></div>
                <div className="menu-item delete" onClick={openDelete}>Deletar</div>
            </div>
        )}

        {/* --- TELAS NOVAS --- */}
        {activeAction === "edit" && selectedOperator && (
            <OperatorEdit 
                operator={selectedOperator} 
                onClose={closeActionModal} 
                onSuccess={() => fetchOperators(user.id)} 
            />
        )}

        {activeAction === "properties" && selectedOperator && (
            <OperatorProperties 
                operator={selectedOperator} 
                onClose={closeActionModal} 
            />
        )}

        {activeAction === "delete" && selectedOperator && (
            <OperatorDelete 
                operator={selectedOperator} 
                onClose={closeActionModal} 
                onSuccess={() => fetchOperators(user.id)}
            />
        )}

        {/* --- MODAL DE ADICIONAR --- */}
        {showAddModal && (
          <div className="add-modal-overlay" onClick={() => setShowAddModal(false)}>
              <div className="add-modal-box" onClick={(e) => e.stopPropagation()}>
                  <div className="add-modal-header">
                      <h2>Novo Colaborador</h2>
                      <p>Crie um acesso para o frente de caixa</p>
                  </div>
                  <div className="modal-input-group">
                      <label>Nome</label>
                      <input className="modal-input" placeholder="Ex: Ana Clara" value={newName} onChange={e => setNewName(e.target.value)} autoFocus />
                  </div>
                  <div className="modal-input-group">
                      <label>Senha</label>
                      <input className="modal-input" placeholder="****" value={newPass} onChange={e => setNewPass(e.target.value)} />
                  </div>
                  <div className="modal-actions">
                      <button className="btn-modal-cancel" onClick={() => setShowAddModal(false)}>Cancelar</button>
                      <button className="btn-modal-save" onClick={handleAdd}>Salvar</button>
                  </div>
              </div>
          </div>
        )}

      </div>
    </div>
  );
}