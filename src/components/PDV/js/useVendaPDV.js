import { useState, useCallback, useMemo } from "react";
import useEstoqueCache from "./useEstoqueCache";

export default function useVendaPDV() {
    // --- ESTADOS DA VENDA ---
    const [inputCode, setInputCode] = useState('');
    const [itensVenda, setItensVenda] = useState([]);
    const [itensCancelados, setItensCancelados] = useState([]); 
    const [pagamentos, setPagamentos] = useState([]);
    const [troco, setTroco] = useState(0); 
    const [notificacao, setNotificacao] = useState({ msg: '', tipo: '' });

    // --- ESTADOS DE SELEÇÃO E EXCLUSÃO ---
    const [itemSelecionado, setItemSelecionado] = useState(null); 
    const [itemParaExcluir, setItemParaExcluir] = useState(null); 
    const [showModalExclusao, setShowModalExclusao] = useState(false);

    // --- IMPORTAÇÃO DO CACHE ---
    const { mapaProdutos, listaProdutos, carregandoEstoque } = useEstoqueCache();

    // --- TOTAIS CALCULADOS ---
    const subtotal = itensVenda.reduce((acc, item) => acc + item.total, 0);
    const totalPago = pagamentos.reduce((acc, pg) => acc + pg.valor, 0);
    const restante = subtotal - totalPago;

    // --- CÁLCULO INTELIGENTE DO TOTAL DE ITENS (MOSTRADOR) ---
    const totalItens = useMemo(() => {
        let qtdUnidades = 0;
        let qtdPeso = 0;

        itensVenda.forEach(item => {
            if (Number.isInteger(item.quantity)) {
                // Se for número inteiro (1, 2, 10), conta como Unidade
                qtdUnidades += item.quantity;
            } else {
                // Se for quebrado (0.5, 1.250), conta como Peso
                qtdPeso += item.quantity;
            }
        });

        // Monta a string de exibição (Ex: "4 UN" ou "0,5 KG" ou "4 UN + 0,5 KG")
        let display = [];
        if (qtdUnidades > 0) display.push(`${qtdUnidades} UN`);
        if (qtdPeso > 0) display.push(`${qtdPeso.toFixed(3).replace('.', ',')} KG`);

        return display.length > 0 ? display.join(' + ') : '0';
    }, [itensVenda]);

    // --- NOTIFICAÇÕES ---
    const mostrarErro = useCallback((msg) => setNotificacao({ msg, tipo: 'erro' }), []);
    const mostrarMensagem = useCallback((msg) => setNotificacao({ msg, tipo: 'info' }), []);
    
    const limparNotificacao = useCallback(() => {
        setNotificacao({ msg: '', tipo: '' });
        document.querySelector('.search-input')?.focus(); 
    }, []);

    // --- LIMPEZA GERAL ---
    const limparVenda = useCallback(() => {
        setItensVenda([]);
        setItensCancelados([]); 
        setPagamentos([]); 
        setInputCode('');
        setTroco(0); 
        setItemParaExcluir(null);
        setItemSelecionado(null);
    }, []);

    const adicionarPagamento = useCallback((metodo, valor) => {
        setPagamentos(prev => [...prev, { metodo, valor }]);
    }, []);

    const cancelarPagamentos = useCallback(() => {
        setPagamentos([]);
        setTroco(0);
    }, []);

    // --- FUNÇÕES DE SELEÇÃO DE ITEM ---
    const selecionarItem = useCallback((item, index) => {
        setItemSelecionado(prev => (prev?.indexOriginal === index ? null : { ...item, indexOriginal: index }));
    }, []);

    const abrirModalExclusao = useCallback(() => {
        if (!itemSelecionado) return;
        setItemParaExcluir(itemSelecionado);
        setShowModalExclusao(true);
    }, [itemSelecionado]);

    const confirmarExclusaoItem = useCallback(() => {
        if (!itemParaExcluir) return;
        setItensVenda(prev => {
            const novaLista = [...prev];
            novaLista.splice(itemParaExcluir.indexOriginal, 1);
            return novaLista;
        });
        setItensCancelados(cancelados => [
            ...cancelados, 
            { ...itemParaExcluir, motivo: "Exclusão Manual (DEL)", dataCancelamento: new Date().toISOString() }
        ]);
        mostrarMensagem(`Item removido: ${itemParaExcluir.name}`);
        setItemParaExcluir(null);
        setItemSelecionado(null);
        setShowModalExclusao(false);
        setTimeout(() => document.querySelector('.search-input')?.focus(), 100);
    }, [itemParaExcluir, mostrarMensagem]);

    // --- LÓGICA DE ADIÇÃO (REVERTIDA PARA PADRÃO - AGRUPA TUDO) ---
    const adicionarOuAtualizarItem = useCallback((produto, qtd) => {
        setItensVenda(prev => {
            // Procura se o produto já existe na lista pelo ID
            const indexExistente = prev.findIndex(item => item.id === produto.id);

            if (indexExistente !== -1) {
                // Se existe, soma a quantidade (seja inteiro ou decimal, junta tudo na mesma linha)
                const novaLista = [...prev];
                const itemExistente = novaLista[indexExistente];
                const novaQtd = itemExistente.quantity + qtd;

                novaLista[indexExistente] = {
                    ...itemExistente,
                    quantity: novaQtd,
                    total: Number((itemExistente.price * novaQtd).toFixed(2)) 
                };
                return novaLista;
            } else {
                // Se não existe, cria novo
                const novoItem = {
                    vendaItemId: Date.now() + Math.random(), 
                    id: produto.id,
                    barcode: produto.barcode,
                    name: produto.name,
                    quantity: qtd,
                    price: produto.price,
                    total: Number((produto.price * qtd).toFixed(2))
                };
                return [novoItem, ...prev];
            }
        });
        setItemSelecionado(null);
    }, []);

    // --- LÓGICA PRINCIPAL: BARCODE (ENTER) ---
    const handleBarcodeSubmit = useCallback((event) => {
        if (event.key === 'Enter') {
            const valorDigitado = event.target.value.trim();
            event.preventDefault();
            
            if (!valorDigitado || carregandoEstoque) return;

            let qtd = 1;
            let barcodeBusca = valorDigitado;

            // Suporte para multiplicador (ex: 0.5*123 ou 2*123)
            if (valorDigitado.includes('*')) {
                const parts = valorDigitado.split('*');
                const qStr = parts[0].replace(',', '.'); 
                const cStr = parts[1];
                
                const qFloat = parseFloat(qStr);
                if (!isNaN(qFloat) && qFloat > 0 && cStr) {
                    qtd = qFloat;
                    barcodeBusca = cStr.trim();
                }
            }

            const produtoEncontrado = mapaProdutos ? mapaProdutos[barcodeBusca] : null;

            if (produtoEncontrado) {
                adicionarOuAtualizarItem(produtoEncontrado, qtd);
                setInputCode(''); 
            } else {
                mostrarErro(`Barcode não encontrado: ${barcodeBusca}`);
                setInputCode('');
            }
        }
    }, [mapaProdutos, carregandoEstoque, mostrarErro, adicionarOuAtualizarItem]);

    // --- ADICIONAR PRODUTO VIA PESQUISA (F4) ---
    const adicionarProdutoExterno = useCallback((produto, qtd) => {
        if (!produto) return;
        adicionarOuAtualizarItem(produto, qtd);
    }, [adicionarOuAtualizarItem]);

    return {
        listaProdutos,
        inputCode, setInputCode, 
        itensVenda, itensCancelados, 
        subtotal, totalItens, troco, setTroco, 
        pagamentos, totalPago, restante,
        handleBarcodeSubmit, limparVenda, 
        adicionarPagamento, cancelarPagamentos, 
        adicionarProdutoExterno,
        notificacao, limparNotificacao, 
        mostrarMensagem, mostrarErro, 
        itemSelecionado, selecionarItem, 
        mapaProdutos, 
        abrirModalExclusao, confirmarExclusaoItem, 
        itemParaExcluir, showModalExclusao, setShowModalExclusao
    };
}