import { supabase } from "../../../../supabase";

// 1. ATUALIZAR ESTOQUE (OTIMIZADO - PARALELO)
export const atualizarEstoque = async (itensVenda) => {
    if (!itensVenda || itensVenda.length === 0) return;
    
    //console.log("Baixando estoque em paralelo...");

    // Cria um array de promessas (operações que vão rodar ao mesmo tempo)
    const promessasDeAtualizacao = itensVenda.map(async (item) => {
        if (!item.id) return;

        try {
            // 1. Busca estoque atual deste item
            const { data: produto, error: erroBusca } = await supabase
                .from('products')
                .select('stock')
                .eq('id', item.id)
                .single();

            if (erroBusca) throw erroBusca;

            if (produto) {
                const estoqueAtual = parseInt(produto.stock || 0);
                const qtdVendida = parseInt(item.quantidade || 0);
                const novoEstoque = estoqueAtual - qtdVendida;

                // 2. Atualiza imediatamente
                const { error: erroUpdate } = await supabase
                    .from('products')
                    .update({ stock: novoEstoque })
                    .eq('id', item.id);
                
                if (erroUpdate) throw erroUpdate;
            }
        } catch (err) {
            console.error(`Erro estoque item ${item.nome}:`, err.message);
            // Não paramos o fluxo geral por um erro de estoque, apenas logamos
        }
    });

    // Aguarda TODAS as atualizações terminarem ao mesmo tempo
    await Promise.all(promessasDeAtualizacao);
};

// 2. SALVAR CANCELAMENTOS (OTIMIZADO - BULK INSERT)
export const salvarCancelamentos = async (itensCancelados, operador) => {
    if (!itensCancelados || itensCancelados.length === 0) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Prepara todos os dados na memória
    const listaParaInserir = itensCancelados.map(item => ({
        user_id: user.id,
        product_id: item.id ? parseInt(item.id) : null,
        product_name: item.nome,
        quantity: parseInt(item.quantidade),
        reason: item.motivo || "Cancelado no PDV",
        operator_name: operador,
        created_at: new Date().toISOString()
    }));

    // Insere tudo de uma vez só (Bulk Insert) em vez de um por um
    const { error } = await supabase.from('sale_cancellations').insert(listaParaInserir);
    
    if (error) console.error("Erro ao salvar cancelamentos:", error);
};