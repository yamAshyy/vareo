import { useState, useEffect, useCallback } from "react";

export default function useVendaPDVUI({ 
    subtotal, limparVenda, setTroco, adicionarPagamento, restante, 
    mostrarMensagem, mostrarErro, cancelarPagamentos, 
    salvarVendaNoBanco, operador,
    // Novos parâmetros necessários para o Delete funcionar
    itemSelecionado, abrirModalExclusao 
}) { 
    const [showPaymentScreen, setShowPaymentScreen] = useState(false);
    const [showInputRecebido, setShowInputRecebido] = useState(false);
    const [metodoPagamento, setMetodoPagamento] = useState('');
    const [showFinalConfirm, setShowFinalConfirm] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [showSearchModal, setShowSearchModal] = useState(false);
    
    // NOVO: Estado para o modal de reiniciar (F5)
    const [showRestartModal, setShowRestartModal] = useState(false);

    const [isSaving, setIsSaving] = useState(false);

    // Adicionado showRestartModal aqui para bloquear outros inputs
    const isInputDisabled = showPaymentScreen || showInputRecebido || showFinalConfirm || isSaving || showCancelModal || showSearchModal || showRestartModal;

    const handleConfirmarPagamento = useCallback((dadosPagamento) => {
        adicionarPagamento(dadosPagamento.metodo, dadosPagamento.valorRecebido);
        const novoRestante = restante - dadosPagamento.valorRecebido;

        if (novoRestante > 0.01) {
            setShowInputRecebido(false);
            setShowPaymentScreen(true);
        } else {
            const valorTroco = Math.abs(novoRestante);
            setTroco(valorTroco);
            setShowInputRecebido(false);
            setShowPaymentScreen(false);
            document.querySelector('.search-input')?.focus();
        }
    }, [adicionarPagamento, restante, setTroco]); 

    const handleCancelarFinalizacao = useCallback(() => {
        setShowFinalConfirm(false); 
        document.querySelector('.search-input')?.focus(); 
    }, []);

    useEffect(() => {
        const handleKeyDown = (event) => {
            const key = event.key;

            // --- F5: REINICIAR (Prioridade Alta) ---
            // Colocamos antes do bloqueio para permitir reiniciar mesmo travado
            if (key === 'F5') {
                event.preventDefault(); // Impede o refresh nativo do navegador
                if (!showRestartModal) {
                    setShowRestartModal(true);
                }
                return;
            }

            // Bloqueio se houver modais abertos (exceto o próprio restart que já foi tratado)
            if (showFinalConfirm || showCancelModal || showSearchModal || showRestartModal) return;

            // --- F4: PESQUISA ---
            if (key === 'F4') {
                event.preventDefault();
                setShowSearchModal(true);
                return;
            }

            // --- F7: CANCELAR TUDO ---
            if (key === 'F7') {
                event.preventDefault();
                if (subtotal > 0) setShowCancelModal(true);
                return;
            }

            // --- DELETE: REMOVER ITEM SELECIONADO ---
            if (key === 'Delete') {
                event.preventDefault();
                if (isInputDisabled) return;

                if (itemSelecionado) {
                    abrirModalExclusao();
                } else if (subtotal > 0) {
                    mostrarErro("Clique em um item da lista para selecionar antes de deletar.");
                }
                return;
            }

            // --- F8: PAGAMENTO ---
            if (key === 'F8') {
                event.preventDefault();
                // Só abre se houver valor na venda e não houver outro modal aberto
                if (subtotal > 0 && !isInputDisabled) {
                    setShowPaymentScreen(true);
                }
                return;
            }
            
            // --- F9: FINALIZAR ---
            if (key === 'F9') {
                event.preventDefault();
                if (!isInputDisabled && subtotal > 0) {
                    if ((subtotal - restante) < 0.01) {
                        mostrarErro("Realize um pagamento antes.");
                    } else {
                        setShowFinalConfirm(true); 
                    }
                }
                return;
            }
            
            // --- NAVEGAÇÃO NA TELA DE PAGAMENTO ---
            if (showPaymentScreen) {
                if (key === 'Escape') {
                    event.preventDefault();
                    cancelarPagamentos(); 
                    setShowPaymentScreen(false);
                    // --- FORÇA O FOCO NO INPUT AO SAIR DO PAGAMENTO ---
                    setTimeout(() => document.querySelector('.search-input')?.focus(), 100);
                } else if (['1', '2', '3'].includes(key)) {
                    event.preventDefault();
                    setMetodoPagamento(key === '1' ? 'Dinheiro' : key === '2' ? 'Cartão' : 'Pix');
                    setShowPaymentScreen(false);
                    setShowInputRecebido(true);
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [
        isInputDisabled, showPaymentScreen, showInputRecebido, showFinalConfirm, 
        showCancelModal, showSearchModal, showRestartModal, // Incluído na dependência
        subtotal, restante, itemSelecionado, abrirModalExclusao, cancelarPagamentos, mostrarErro
    ]); 

    return {
        showPaymentScreen, setShowPaymentScreen, showInputRecebido, setShowInputRecebido,
        metodoPagamento, handleConfirmarPagamento, isInputDisabled, showFinalConfirm,
        handleCancelarFinalizacao, showCancelModal, setShowCancelModal, showSearchModal, setShowSearchModal,
        // Retornamos os novos estados para o VendaPDV usar
        showRestartModal, setShowRestartModal
    };
}