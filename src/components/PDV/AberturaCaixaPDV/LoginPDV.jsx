import React, { useState, useEffect, useRef } from 'react';
import './LoginPDV.css';

// Importação do Supabase
import { supabase } from "../../../supabase"; 

export default function LoginPDV({ onLoginSucesso }) {
    const [usuario, setUsuario] = useState('');
    const [senha, setSenha] = useState('');
    const [listaOperadores, setListaOperadores] = useState([]); 
    const [erro, setErro] = useState('');
    const [loading, setLoading] = useState(true);

    // Novo estado para controlar o menu visual
    const [dropdownAberto, setDropdownAberto] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const fetchOperadores = async () => {
            // 1. Verifica se o Admin está logado
            const { data: { user } } = await supabase.auth.getUser();
            
            if (!user) {
                setErro("Admin não autenticado.");
                setLoading(false);
                return;
            }

            try {
                // 2. Busca operadores no Supabase
                const { data, error } = await supabase
                    .from('operators')
                    .select('*')
                    .eq('user_id', user.id);

                if (error) throw error;
                
                // 3. Formata os dados para o sistema entender
                // Importante: O banco chama 'pin_password', mas o código espera 'password'
                const lista = data.map(op => ({
                    id: op.id,
                    name: op.name,
                    password: op.pin_password, // 👈 Faz o mapa da coluna certa
                    ...op
                }));

                setListaOperadores(lista);
            } catch (err) {
                console.error("Erro ao buscar operadores:", err);
                setErro("Erro ao carregar lista de operadores.");
            }
            setLoading(false);
        };

        fetchOperadores();

        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownAberto(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);

    }, []);

    const handleEntrar = () => {
        if (!usuario) {
            setErro('Selecione um operador!');
            return;
        }
        if (!senha) {
            setErro('Digite a senha!');
            return;
        }

        // Busca o operador selecionado na lista carregada
        const operadorSelecionado = listaOperadores.find(op => op.name === usuario);

        if (operadorSelecionado) {
            // Verifica a senha
            if (operadorSelecionado.password === senha) {
                onLoginSucesso(usuario);
            } else {
                setErro('Senha incorreta.');
                setSenha('');
            }
        } else {
            setErro('Erro: Operador não encontrado.');
        }
    };

    const selecionarOperador = (nome) => {
        setUsuario(nome);
        setDropdownAberto(false);
        setErro(''); // Limpa erro ao mudar operador
    };

    return (
        <div className="login-overlay">
            <div className="login-box">
                <h2>Bem-vindo!</h2>
                <p style={{fontSize: '16px', color: '#262626ff', marginBottom: '20px'}}>
                    Vamos iniciar a abertura do caixa.
                </p>
                
                <div className="campo-group" ref={dropdownRef}>
                    <label>Operador</label>
                    
                    <div 
                        className={`custom-select ${dropdownAberto ? 'aberto' : ''}`} 
                        onClick={() => !loading && setDropdownAberto(!dropdownAberto)}
                    >
                        <div className="select-trigger">
                            <span>{usuario || "Selecione quem é você..."}</span>
                            <span className="arrow">▼</span>
                        </div>
                        
                        {dropdownAberto && (
                            <div className="select-options">
                                {listaOperadores.length === 0 ? (
                                    <div className="select-option disabled">Nenhum operador encontrado</div>
                                ) : (
                                    listaOperadores.map(op => (
                                        <div 
                                            key={op.id} 
                                            className={`select-option ${usuario === op.name ? 'selected' : ''}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                selecionarOperador(op.name);
                                            }}
                                        >
                                            <span className="status-dot"></span>
                                            {op.name}
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </div>
                
                <div className="campo-group">
                    <label>Senha</label>
                    <input 
                        type="password" 
                        placeholder="******"
                        value={senha}
                        className={erro ? 'input-error' : ''}
                        onChange={(e) => {
                            setSenha(e.target.value);
                            if(erro) setErro(''); 
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && handleEntrar()}
                        disabled={loading}
                    />
                    {erro && <div className="texto-erro-input">{erro}</div>}
                </div>

                <button 
                    onClick={handleEntrar} 
                    className="btn-entrar"
                    disabled={loading}
                >
                    {loading ? 'CARREGANDO...' : 'ABRIR CAIXA'}
                </button>
            </div>
        </div>
    );
}