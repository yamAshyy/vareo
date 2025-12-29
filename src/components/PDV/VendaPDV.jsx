import React, { useState, useEffect, useMemo, useCallback } from "react"; 
import "./vendaPDV.css";
import { supabase } from "../../supabase"; 

// --- COMPONENTES ---
import OperatorsAuth from "../Operators/OperatorsAuth"; 
import LoginPDV from "./AberturaCaixaPDV/LoginPDV.jsx";
import FundoCaixaPDV from "./FundoCaixaPDV/FundoCaixaPDV.jsx";
import FechamentoCaixaPDV from "./FechamentoCaixaPDV/FechamentoCaixaPDV.jsx";
import ListaItensPDV from "./ItensPDV/ListaItensPDV.jsx";
import MovimentacaoModal from "./MovimentacaoCaixa/MovimentacaoModal.jsx";
import TelaPagamento from "./Pagamento/TelaPagamento/TelaPagamento.jsx";
import InputRecebido from "./Pagamento/InputRecebido/InputRecebido.jsx"; 
import ConfirmacaoFinal from "./Confirmação/ConfirmacaoFinal.jsx"; 
import ModalPerguntaImpressao from "./Impressao/ModalPerguntaImpressao.jsx";
import ImpressaoRecibo from "./Impressao/ImpressaoRecibo.jsx";
import TopNotification from "./TopNotification/TopNotification.jsx"; 
import PainelControle from "./PainelControle/PainelControle.jsx";
import ModalCancelamentoTotal from "./CancelamentoTotal/ModalCancelamentoTotal.jsx";
import ModalPesquisaProdutos from "./PesquisaProdutos/ModalPesquisaProdutos.jsx";
import ModalConfirmarExclusao from "./Exclusao/ModalConfirmarExclusao.jsx";
import ModalPesquisaClientes from "./PesquisaClientes/ModalPesquisaClientes.jsx"; 
import ModalReiniciarSistema from "./Reiniciar/ModalReiniciarSistema.jsx"; 

// --- COMPONENTE DE OFFLINE ---
import OfflineIndicator from "./OfflineMode/OfflineIndicator.jsx"; 

// --- HOOKS ---
import useVendaPDV from "./js/useVendaPDV.js"; 
import useVendaPDVUI from "./js/useVendaPDVUI.js"; 

// --- SERVIÇOS ---
import { 
    salvarAberturaCaixa, 
    salvarMovimentacaoCaixa, 
    calcularResumoFechamento, 
    fecharCaixaNoBanco 
} from "./js/dataBase/caixaService.js";

import { 
    salvarVendaFirestore, 
    salvarVendaCanceladaTotal, 
    montarDadosDaVenda, 
    gerarCodigoRecibo,
    processarFilaOffline,
    getQuantidadeVendasOffline
} from "./js/dataBase/vendaService.js";

export default function VendaPDV({ onClose }) { 
    // ESTADOS GERAIS
    const [etapaSistema, setEtapaSistema] = useState('LOADING'); 
    const [operador, setOperador] = useState('');
    const [fundoCaixa, setFundoCaixa] = useState(0);
    const [sessaoId, setSessaoId] = useState(null); 
    
    // ESTADO DA LOGO & DATA
    const [logoPDV, setLogoPDV] = useState(localStorage.getItem('PDV_LOGO') || null);
    const [dataHora, setDataHora] = useState('');

    // CONTROLE DE ESTADOS UI
    const [modalMovimentacaoOpen, setModalMovimentacaoOpen] = useState(false);
    const [tipoMovimentacao, setTipoMovimentacao] = useState(''); 
    const [dadosFechamento, setDadosFechamento] = useState(null);
    const [showModalImpressao, setShowModalImpressao] = useState(false);
    const [dadosUltimaVenda, setDadosUltimaVenda] = useState(null);
    const [processandoFinalizacao, setProcessandoFinalizacao] = useState(false);
    const [showPainelControle, setShowPainelControle] = useState(false);

    // ESTADO PARA SAÍDA COM SENHA
    const [showExitAuth, setShowExitAuth] = useState(false);

    // ESTADOS PARA CLIENTE
    const [showModalCliente, setShowModalCliente] = useState(false);
    const [clienteSelecionado, setClienteSelecionado] = useState(null);

    // --- ESTADOS PARA OFFLINE ---
    const [isOffline, setIsOffline] = useState(!navigator.onLine);
    const [vendasPendentes, setVendasPendentes] = useState(0);
    const [syncProgress, setSyncProgress] = useState(0); 
    const [syncLog, setSyncLog] = useState("");

    // --- HOOK DE LÓGICA DE VENDA ---
    const { 
        inputCode, setInputCode, itensVenda, itensCancelados, 
        subtotal, totalItens, troco, setTroco, 
        handleBarcodeSubmit, limparVenda, 
        notificacao, limparNotificacao, mostrarMensagem, mostrarErro, 
        restante, adicionarPagamento, cancelarPagamentos,
        pagamentos, adicionarProdutoExterno, mapaProdutos,
        listaProdutos, // <--- AQUI: Pegamos a lista correta
        
        // Exclusão/seleção
        itemSelecionado, selecionarItem, abrirModalExclusao, 
        confirmarExclusaoItem, itemParaExcluir, showModalExclusao, setShowModalExclusao
    } = useVendaPDV();

    // --- HOOK DE INTERFACE (TECLADO) ---
    const {
        showPaymentScreen, setShowPaymentScreen, 
        showInputRecebido, setShowInputRecebido,
        metodoPagamento, handleConfirmarPagamento, 
        isInputDisabled, showFinalConfirm, handleCancelarFinalizacao,
        showCancelModal, setShowCancelModal,
        showSearchModal, setShowSearchModal,
        // Novos estados do Reiniciar (F5)
        showRestartModal, setShowRestartModal 
    } = useVendaPDVUI({ 
        subtotal, limparVenda, setTroco, adicionarPagamento, restante, 
        mostrarMensagem, mostrarErro, cancelarPagamentos,
        operador,
        itemSelecionado,   
        abrirModalExclusao  
    }); 

    // Bloqueio geral de inputs (adicionado showRestartModal)
    const inputBloqueadoGeral = isInputDisabled || modalMovimentacaoOpen || showModalImpressao || processandoFinalizacao || showPainelControle || showCancelModal || showSearchModal || showModalExclusao || showModalCliente || showExitAuth || showRestartModal;

    // --- FUNÇÃO AUXILIAR PARA FOCAR NO INPUT ---
    const focarInput = useCallback(() => {
        setTimeout(() => {
            document.querySelector('.search-input')?.focus();
        }, 100);
    }, []);

    // --- EFEITO: MONITORAR CONEXÃO E SINCRONIZAR ---
    useEffect(() => {
        setVendasPendentes(getQuantidadeVendasOffline());

        const handleOnline = () => {
            setIsOffline(false);
            setSyncLog("Conexão detectada. Iniciando...");
            
            processarFilaOffline((progresso, mensagem) => {
                setSyncProgress(progresso);
                setSyncLog(mensagem);
            }).then((qtd) => {
                if (qtd > 0) mostrarMensagem(`${qtd} vendas sincronizadas com sucesso!`);
                setVendasPendentes(getQuantidadeVendasOffline());
                setSyncProgress(0);
                setSyncLog("");
            });
        };

        const handleOffline = () => {
            setIsOffline(true);
            setSyncLog(""); 
            mostrarErro("Sem conexão! Modo Offline ativado.");
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    const handleSairConfirmado = () => {
        setShowExitAuth(false);
        if (onClose) onClose();
    };

    const fetchLogoDoBanco = async () => {
        if (!navigator.onLine) return; 
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data, error } = await supabase.from('profiles').select('logo_url').eq('id', user.id).single();
                if (!error && data?.logo_url) {
                    setLogoPDV(data.logo_url);
                    localStorage.setItem('PDV_LOGO', data.logo_url);
                }
            }
        } catch (err) { console.error(err); }
    };

    useEffect(() => {
        fetchLogoDoBanco();
        window.addEventListener('pdv-logo-updated', fetchLogoDoBanco);
        return () => window.removeEventListener('pdv-logo-updated', fetchLogoDoBanco);
    }, []);

    useEffect(() => {
        const updateClock = () => {
            const now = new Date();
            setDataHora(`${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} | ${now.toLocaleDateString('pt-BR')}`);
        };
        updateClock(); 
        const interval = setInterval(updateClock, 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const operadorSalvo = localStorage.getItem('PDV_OPERADOR');
        const fundoSalvo = localStorage.getItem('PDV_FUNDO');
        const sessaoSalva = localStorage.getItem('PDV_SESSAO_ID');
        if (operadorSalvo && fundoSalvo && sessaoSalva) {
            setOperador(operadorSalvo); setFundoCaixa(parseFloat(fundoSalvo)); setSessaoId(sessaoSalva);
            setEtapaSistema('VENDAS'); 
        } else {
            setEtapaSistema('LOGIN');
        }
    }, []);

    // --- ATALHOS GLOBAIS FORA DO HOOK UI ---
    useEffect(() => {
        const handleGlobalKeys = async (e) => {
            if (e.key === 'Escape') {
                // Se estiver na autenticação de saída
                if (showExitAuth) {
                    setShowExitAuth(false);
                    focarInput();
                    return;
                }
                
                // Lógica de telas principais
                if (etapaSistema === 'LOGIN') {
                    e.preventDefault();
                    setShowExitAuth(true);
                    return;
                } else if (etapaSistema === 'FECHAMENTO') {
                    e.preventDefault();
                    setEtapaSistema('VENDAS');
                    focarInput();
                    return;
                }

                // Se nenhum modal bloqueante estiver aberto, ESC foca no input
                if (!inputBloqueadoGeral && !showPainelControle) {
                    e.preventDefault();
                    focarInput();
                }
                return;
            }

            if (e.key === 'F12') { 
                e.preventDefault(); 
                setShowPainelControle(prev => !prev); 
                // Se estiver fechando o painel, foca
                if(showPainelControle) focarInput();
                return; 
            }

            if (showPainelControle || inputBloqueadoGeral) return;

            if (e.key === 'F1' && etapaSistema === 'VENDAS') {
                e.preventDefault();
                setEtapaSistema('LOADING');
                try {
                    const resumo = await calcularResumoFechamento(sessaoId);
                    setDadosFechamento(resumo);
                    setEtapaSistema('FECHAMENTO');
                } catch (err) {
                    mostrarErro("Erro totais: " + err.message);
                    setEtapaSistema('VENDAS');
                    focarInput();
                }
            }

            if (e.key === 'F2') { e.preventDefault(); setModalMovimentacaoOpen(true); }
            if (e.key === 'F3') { e.preventDefault(); setShowModalCliente(true); }
        };

        window.addEventListener('keydown', handleGlobalKeys);
        return () => window.removeEventListener('keydown', handleGlobalKeys);
    }, [etapaSistema, inputBloqueadoGeral, sessaoId, mostrarErro, showPainelControle, showExitAuth, focarInput]);

    const handleLoginSucesso = (usuario) => { setOperador(usuario); setEtapaSistema('FUNDO'); };
    
    const handleConfirmarFundo = async (valor) => {
        try {
            const idSessao = await salvarAberturaCaixa(operador, valor);
            setSessaoId(idSessao); setFundoCaixa(valor);
            localStorage.setItem('PDV_OPERADOR', operador); 
            localStorage.setItem('PDV_FUNDO', valor); 
            localStorage.setItem('PDV_SESSAO_ID', idSessao);
            setEtapaSistema('VENDAS');
            focarInput();
        } catch (e) { mostrarErro("Erro abertura: " + e.message); }
    };

    const handleConfirmarFechamentoCaixa = async (valor) => {
        try {
            await fecharCaixaNoBanco(sessaoId, dadosFechamento, valor);
            localStorage.removeItem('PDV_OPERADOR'); 
            localStorage.removeItem('PDV_FUNDO'); 
            localStorage.removeItem('PDV_SESSAO_ID');
            setOperador(''); setFundoCaixa(0); setSessaoId(null); 
            setEtapaSistema('LOGIN');
            mostrarMensagem("Caixa fechado com sucesso!");
        } catch (e) { mostrarErro(e.message); }
    };

    const handleConfirmarCancelamentoTotal = async () => {
        try {
            const dadosCancelamento = montarDadosDaVenda({
                operador, sessaoId, subtotal, totalPago: 0, troco: 0, restante: subtotal,
                itensVenda, itensCancelados: [], pagamentos: [], codigoRecibo: gerarCodigoRecibo()
            });
            await salvarVendaCanceladaTotal(dadosCancelamento);
            limparVenda(); 
            setClienteSelecionado(null);
            setShowCancelModal(false); 
            mostrarMensagem("Venda Cancelada!");
            focarInput();
        } catch (e) { mostrarErro(e.message); setShowCancelModal(false); }
    };

    // --- FUNÇÃO PARA REINICIAR (F5) ---
    const handleReiniciarSistema = () => {
        window.location.reload(); 
    };

    const handleConfirmarFinalizacao = async () => {
        // 1. Monta os dados para o recibo
        const dados = montarDadosDaVenda({
            operador, sessaoId, subtotal, totalPago: subtotal - restante, troco, restante,
            itensVenda, itensCancelados, pagamentos, codigoRecibo: gerarCodigoRecibo()
        });

        if (clienteSelecionado) {
            dados.cliente = { id: clienteSelecionado.id, nome: clienteSelecionado.name, cpf: clienteSelecionado.cpf_cnpj };
        }

        // 2. Coloca os dados no componente do recibo
        setDadosUltimaVenda(dados); 
        handleCancelarFinalizacao(); 
        setProcessandoFinalizacao(true);

        // 3. Pausa para renderização
        await new Promise(resolve => setTimeout(resolve, 100));

        // 4. CHAMA O WINDOWS E AGUARDA
        if (window.electronAPI) {
            console.log("Chamando impressão e aguardando...");
            await window.electronAPI.chamarImpressao();
        } else {
            window.print();
        }

        // 5. SALVA NO BANCO
        console.log("Impressão concluída ou fechada. Salvando dados...");
        await salvarEConcluir(dados);
    };

    const salvarEConcluir = async (dados) => {
        try {
            await salvarVendaFirestore(dados);
            
            if (!navigator.onLine) {
                setVendasPendentes(prev => prev + 1); 
                mostrarMensagem("Venda salva no DISPOSITIVO (Offline).");
            } else {
                mostrarMensagem("Venda Sucesso!");
            }

            limparVenda(); 
            setClienteSelecionado(null); 
            setDadosUltimaVenda(null);
            setShowModalImpressao(false); 
            setProcessandoFinalizacao(false);
            
            focarInput();
        } catch (e) { 
            mostrarErro(e.message); 
            setProcessandoFinalizacao(false); 
        }
    };

    if (etapaSistema === 'LOADING') return <div className="loading-screen">Carregando...</div>;
    const inputProgress = Math.min(inputCode.length / 13, 1);

    return (
        <div className="app-container">
            <OfflineIndicator 
                isOffline={isOffline} 
                vendasPendentes={vendasPendentes} 
                progress={syncProgress} 
                logMessage={syncLog} 
            />

            {showExitAuth && <OperatorsAuth onAuthorized={handleSairConfirmado} onClose={() => { setShowExitAuth(false); focarInput(); }} />}
            {showPainelControle && <PainelControle onClose={() => { setShowPainelControle(false); focarInput(); }} />}
            <TopNotification notificacao={notificacao} onClose={limparNotificacao} />
            <ImpressaoRecibo dadosVenda={dadosUltimaVenda} />
            
            {showRestartModal && (
                <ModalReiniciarSistema 
                    onConfirmar={handleReiniciarSistema} 
                    onCancelar={() => { setShowRestartModal(false); focarInput(); }} 
                />
            )}
            
            {modalMovimentacaoOpen && <MovimentacaoModal tipo={tipoMovimentacao} onConfirmar={async ({ tipo, valor, motivo }) => { try { await salvarMovimentacaoCaixa(sessaoId, tipo, valor, motivo, operador); mostrarMensagem(`${tipo === 'SANGRIA' ? 'Sangria' : 'Suprimento'} realizada!`); setModalMovimentacaoOpen(false); focarInput(); } catch (e) { mostrarErro(e.message); } }} onCancelar={() => { setModalMovimentacaoOpen(false); focarInput(); }} />}
            {showCancelModal && <ModalCancelamentoTotal onConfirmar={handleConfirmarCancelamentoTotal} onCancelar={() => { setShowCancelModal(false); focarInput(); }} />}
            
            {/* AQUI ESTÁ A CORREÇÃO NO JSX: */}
            <ModalPesquisaProdutos 
                isOpen={showSearchModal} 
                onClose={() => { setShowSearchModal(false); focarInput(); }} 
                listaProdutos={listaProdutos} // <--- Passando a lista real
                onConfirmar={(p, q) => { adicionarProdutoExterno(p, q); focarInput(); }} 
            />

            <ModalPesquisaClientes isOpen={showModalCliente} onClose={() => { setShowModalCliente(false); focarInput(); }} onConfirmar={(c) => { setClienteSelecionado(c); setShowModalCliente(false); mostrarMensagem(`Cliente: ${c.name} selecionado!`); focarInput(); }} />
            
            {showModalExclusao && <ModalConfirmarExclusao item={itemParaExcluir} onConfirmar={confirmarExclusaoItem} onCancelar={() => { setShowModalExclusao(false); focarInput(); }} />}

            {etapaSistema === 'LOGIN' && <LoginPDV onLoginSucesso={handleLoginSucesso} />}
            {etapaSistema === 'FUNDO' && <FundoCaixaPDV operador={operador} onConfirmarFundo={handleConfirmarFundo} />}
            {etapaSistema === 'FECHAMENTO' && <FechamentoCaixaPDV operador={operador} fundoInicial={fundoCaixa} resumoDoBanco={dadosFechamento} onConfirmarFechamento={handleConfirmarFechamentoCaixa} onCancelar={() => { setEtapaSistema('VENDAS'); focarInput(); }} />}

            <header className="top-panel">
                <div className="top-bar-left">
                    <img src="/assets/YamProduction.png" alt="Logo" className="top-bar-logo" />
                </div>
                <div className="top-bar-center">
                    <span className="panel-title">
                        Caixa 1 - {operador ? `${operador}` : 'Fechado'}
                        {clienteSelecionado && <span style={{marginLeft:'15px', color:'#fde047', fontSize:'0.9em'}}><i className="fa-solid fa-user"></i> {clienteSelecionado.name}</span>}
                    </span>
                </div>
                <div className="top-bar-right"><span className="top-clock">{dataHora}</span></div>
            </header>

            <div className="main-content-wrapper">
                <div className="left-panel">
                    <input type="text" className="search-input" placeholder={inputBloqueadoGeral ? "Sistema Bloqueado..." : "Código de Barras..."} value={inputCode} onChange={(e) => setInputCode(e.target.value)} onKeyPress={handleBarcodeSubmit} autoFocus={!inputBloqueadoGeral} disabled={inputBloqueadoGeral} style={{ '--progress': inputProgress }} />
                    <div className="info-labels">
                        <p className="info-label-text col-desc">Descrição</p>
                        <p className="info-label-text col-calc">Qtd x Valor</p>
                        <p className="info-label-text col-total">Total</p>
                    </div>
                    <hr className="separator-line" />
                    
                    <ListaItensPDV 
                        itens={itensVenda} 
                        itemSelecionado={itemSelecionado} 
                        onItemClick={selecionarItem} 
                    /> 
                </div>
                <div className="right-content">
                    <div className="total-panel-right"> 
                        {logoPDV && <img src={logoPDV} alt="Logo" className="pdv-custom-logo" />}
                        <div className="info-card-group total-venda-card"><span className="card-label">SUBTOTAL</span><span className="card-value">R$ {subtotal.toFixed(2).replace('.', ',')}</span></div>
                        <div className="info-card-group itens-card"><span className="card-label">ITENS</span><span className="card-value">{totalItens}</span></div>
                        <div className="info-card-group troco-card"><span className="card-label">TROCO</span><span className="card-value">R$ {troco.toFixed(2).replace('.', ',')}</span></div>
                    </div>
                </div>
            </div>

            {showPaymentScreen && <TelaPagamento subtotal={subtotal} restante={restante} onFechar={() => setShowPaymentScreen(false)} />}
            {showInputRecebido && <InputRecebido subtotal={subtotal} valorRestante={restante} metodo={metodoPagamento} onConfirmar={handleConfirmarPagamento} onFechar={() => { setShowInputRecebido(false); setShowPaymentScreen(true); }} />}
            {showFinalConfirm && <ConfirmacaoFinal troco={troco} onConfirmarFinalizacao={handleConfirmarFinalizacao} onCancelar={() => { handleCancelarFinalizacao(); focarInput(); }} />}
        </div>
    );
}