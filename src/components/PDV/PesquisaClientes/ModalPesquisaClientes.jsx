import React, { useState, useEffect, useRef, useMemo } from 'react';
import { supabase } from '../../../supabase'; // Ajuste o caminho conforme sua estrutura
import './ModalPesquisaClientes.css';

export default function ModalPesquisaClientes({ isOpen, onClose, onConfirmar }) {
    const [termoBusca, setTermoBusca] = useState('');
    const [listaClientes, setListaClientes] = useState([]);
    const [indexSelecionado, setIndexSelecionado] = useState(0);
    const [loading, setLoading] = useState(true);

    const inputBuscaRef = useRef(null);
    const listaRef = useRef(null);

    // 1. Carregar Clientes do Banco ao Abrir
    useEffect(() => {
        if (isOpen) {
            setLoading(true);
            setTermoBusca('');
            setIndexSelecionado(0);
            
            async function fetchClientes() {
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    const { data, error } = await supabase
                        .from('customers')
                        .select('*')
                        .eq('user_id', user.id)
                        .order('name', { ascending: true });

                    if (!error && data) {
                        setListaClientes(data);
                    }
                }
                setLoading(false);
                setTimeout(() => inputBuscaRef.current?.focus(), 100);
            }
            fetchClientes();
        }
    }, [isOpen]);

    // 2. Filtro Inteligente
    const clientesFiltrados = useMemo(() => {
        if (!termoBusca) return listaClientes;
        const termo = termoBusca.toLowerCase();
        
        return listaClientes.filter(c => {
            const nome = c.name ? c.name.toLowerCase() : '';
            const cpf = c.cpf_cnpj ? c.cpf_cnpj.toString() : '';
            const phone = c.phone ? c.phone.toString() : '';
            
            return nome.includes(termo) || cpf.includes(termo) || phone.includes(termo);
        });
    }, [listaClientes, termoBusca]);

    // 3. Resetar seleção ao buscar
    useEffect(() => {
        setIndexSelecionado(0);
        if(listaRef.current) listaRef.current.scrollTop = 0;
    }, [termoBusca]);

    // 4. Scroll Automático
    useEffect(() => {
        if (listaRef.current && clientesFiltrados.length > 0) {
            const rowHeight = 49; 
            const container = listaRef.current;
            const visibleRows = Math.floor(container.clientHeight / rowHeight);
            
            if (indexSelecionado >= visibleRows + (container.scrollTop / rowHeight) - 1) {
                 container.scrollTop = (indexSelecionado - visibleRows + 2) * rowHeight;
            } else if (indexSelecionado < container.scrollTop / rowHeight) {
                 container.scrollTop = indexSelecionado * rowHeight;
            }
        }
    }, [indexSelecionado, clientesFiltrados]);

    // 5. Teclado
    const handleKeyDown = (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setIndexSelecionado(prev => (prev < clientesFiltrados.length - 1 ? prev + 1 : prev));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setIndexSelecionado(prev => (prev > 0 ? prev - 1 : 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (clientesFiltrados.length > 0) {
                confirmarCliente(clientesFiltrados[indexSelecionado]);
            }
        } else if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
        }
    };

    const confirmarCliente = (cliente) => {
        onConfirmar(cliente);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-pesquisa-overlay">
            <div className="modal-pesquisa-container">
                
                {/* Header */}
                <div className="modal-pesquisa-header">
                    <h2><i className="fa-solid fa-users"></i> Selecionar Cliente</h2>
                    <button className="fechar-btn-icon" onClick={onClose} title="Fechar (ESC)">
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>

                {/* Barra de Busca */}
                <div className="barra-busca-container">
                        <div className="input-wrapper-moderno">
                        <i className="fa-solid fa-search" style={{color:'#94a3b8'}}></i>
                        <input 
                            ref={inputBuscaRef}
                            type="text" 
                            className="input-pesquisa-moderno"
                            placeholder="Busque por nome, CPF ou telefone..."
                            value={termoBusca}
                            onChange={e => setTermoBusca(e.target.value)}
                            onKeyDown={handleKeyDown}
                            autoComplete="off"
                        />
                        </div>
                </div>

                {/* Lista */}
                <div className="lista-produtos-scroll-moderno" ref={listaRef}>
                    <table className="tabela-pesquisa-moderna">
                        <thead className="tabela-header-fixo">
                            <tr>
                                <th style={{width:'40%'}}>Nome do Cliente</th>
                                <th style={{width:'25%'}}>CPF / CNPJ</th>
                                <th style={{width:'20%'}}>Telefone</th>
                                <th style={{width:'15%'}}>Email</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr><td colSpan="4" style={{textAlign:'center', padding:'30px', color:'#64748b'}}>Carregando clientes...</td></tr>
                            )}

                            {!loading && clientesFiltrados.length === 0 && (
                                <tr><td colSpan="4" style={{textAlign:'center', padding:'30px', color:'#94a3b8'}}>
                                    Nenhum cliente encontrado.
                                </td></tr>
                            )}

                            {!loading && clientesFiltrados.map((c, index) => (
                                <tr 
                                    key={c.id} 
                                    className={`linha-produto ${index === indexSelecionado ? 'selecionada' : ''}`}
                                    onClick={() => confirmarCliente(c)}
                                    onMouseEnter={() => setIndexSelecionado(index)}
                                >
                                    <td style={{fontWeight:'600'}}>{c.name}</td>
                                    <td>{c.cpf_cnpj || '-'}</td>
                                    <td>{c.phone || '-'}</td>
                                    <td style={{fontSize:'0.85rem', color:'#64748b'}}>{c.email || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Rodapé */}
                <div className="modal-footer-atalhos">
                    Propriedade de YamProductions
                </div>
            </div>
        </div>
    );
}