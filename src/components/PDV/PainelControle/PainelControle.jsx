import React, { useState, useEffect, useRef } from "react";
import "./PainelControle.css";

export default function PainelControle({ onClose }) {
  const [input, setInput] = useState("");
  const [sistemaIniciado, setSistemaIniciado] = useState(false);
  const [logs, setLogs] = useState([
    { type: "system", text: "Painel de Controle Administrativo Vareo" },
    { type: "error", text: "SISTEMA BLOQUEADO. Digite o comando de ativação para prosseguir." }
  ]);
  
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const COMANDO_ATIVACAO = "vareo server start"; // Sua senha de acesso

  // Auto-scroll para o final dos logs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  // Foco no input ao abrir
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const adicionarLog = (text, type = "info") => {
    const time = new Date().toLocaleTimeString('pt-BR');
    setLogs(prev => [...prev, { text, type, time }]);
  };

  const processarComando = (e) => {
    if (e.key !== 'Enter' || !input.trim()) return;
    
    const cmdOriginal = input.trim();
    const cmd = cmdOriginal.toLowerCase();
    setInput("");

    // Lógica de Ativação
    if (!sistemaIniciado) {
      if (cmdOriginal === COMANDO_ATIVACAO) {
        setSistemaIniciado(true);
        adicionarLog("Acesso aprovado, seja bem vindo.", "success");
        adicionarLog("Digite '/help' para listar as funções.", "system");
      } else {
        adicionarLog(`Acesso Negado.`, "error");
      }
      return;
    }

    // Comandos após ativação
    adicionarLog(`> ${cmdOriginal}`, "command");

    switch (cmd) {
      case "/help":
        adicionarLog("FUNÇÕES DISPONÍVEIS:", "system");
        adicionarLog("/status - Ver integridade do LocalStorage");
        adicionarLog("/clear  - Limpar histórico de logs");
        adicionarLog("/reset  - Limpar cache total e deslogar");
        adicionarLog("/exit   - Sair do painel");
        break;

      case "/status":
        const sessao = localStorage.getItem('PDV_SESSAO_ID') ? 'ATIVA' : 'NULA';
        adicionarLog(`Sessão Local: ${sessao}`, "info");
        adicionarLog(`Operador: ${localStorage.getItem('PDV_OPERADOR') || 'NENHUM'}`, "info");
        break;

      case "/clear":
        setLogs([{ type: "system", text: "Histórico limpo." }]);
        break;

      case "/reset":
        if (window.confirm("Isso apagará todos os dados locais. Continuar?")) {
            localStorage.clear();
            window.location.reload();
        }
        break;

      case "/exit":
        onClose();
        break;

      default:
        adicionarLog(`Erro: Função '${cmd}' desconhecida.`, "error");
    }
  };

  return (
    <div className="admin-overlay" onClick={onClose}>
      <div className="admin-container" onClick={e => e.stopPropagation()}>
        
        {/* Header idêntico ao ModalPesquisaProdutos */}
        <div className="admin-header">
          <h2><i className="fa-solid fa-shield-halved"></i> Painel de Controle (ADMIN)</h2>
          <button className="admin-close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Barra de Entrada de Comandos */}
        <div className="admin-input-section">
            <div className={`admin-input-wrapper ${!sistemaIniciado ? 'is-locked' : ''}`}>
                <i className={`fa-solid ${sistemaIniciado ? 'fa-terminal' : 'fa-lock'}`}></i>
                <input 
                    ref={inputRef}
                    type="text" 
                    placeholder={sistemaIniciado ? "Aguardando comando" : "Area restrita"}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={processarComando}
                    autoComplete="off"
                />
            </div>
        </div>

        {/* Área de Log (Onde ficariam os produtos) */}
        <div className="admin-log-area" ref={scrollRef}>
          {logs.map((log, i) => (
            <div key={i} className={`log-entry ${log.type}`}>
              <span className="log-timestamp">[{log.time}]</span>
              <span className="log-msg">{log.text}</span>
            </div>
          ))}
        </div>

        {/* Rodapé de Atalhos */}
        <div className="admin-footer">
            <div className="footer-brand">Propriedade de YamProductions</div>
        </div>
      </div>
    </div>
  );
}