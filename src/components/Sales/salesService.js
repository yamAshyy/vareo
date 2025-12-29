import { supabase } from "../../supabase"; 

// --- BUSCAR LISTA DE VENDAS (HISTÓRICO) ---
export const buscarHistoricoVendasPaginado = async (page = 0, limit = 20, termoBusca = '') => {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Usuário não logado.");

        const from = page * limit;
        const to = from + limit - 1;

        let query = supabase
            .from('historico_vendas_unificado') 
            .select('*')
            .eq('user_id', user.id)
            .order('data', { ascending: false })
            .range(from, to);

        if (termoBusca) {
            query = query.or(`codigo.ilike.%${termoBusca}%,metodo.ilike.%${termoBusca}%`);
        }

        const { data, error } = await query;

        if (error) throw error;

        // Mapeia os dados para garantir que o front receba certinho
        return data.map(venda => ({
            ...venda,
            operador: venda.operador || "Não Identificado" // Garante que não fique vazio
        }));

    } catch (error) {
        console.error("Erro ao buscar histórico:", error);
        return [];
    }
};

// --- BUSCAR ITENS DA VENDA (DETALHES) ---
export const buscarItensDaVenda = async (idVenda, tipoStatus) => {
    // Se for 'cancel', busca em 'canceled_items', senão 'sale_items'
    const tabelaItens = tipoStatus === 'cancel' ? 'canceled_items' : 'sale_items';
    const colunaIdEstrangeiro = tipoStatus === 'cancel' ? 'canceled_receipt_id' : 'sale_id';

    try {
        const { data, error } = await supabase
            .from(tabelaItens)
            .select('*')
            .eq(colunaIdEstrangeiro, idVenda);

        if (error) throw error;
        return data;
    } catch (error) {
        console.error("Erro ao buscar detalhes:", error);
        return [];
    }
};

// --- DELETAR VENDA ---
export const deletarVendaPermanente = async (idVenda, tipoStatus) => {
    const tabela = tipoStatus === 'cancel' ? 'canceled_receipts' : 'receipts';

    console.log(`Deletando ID ${idVenda} da tabela ${tabela}...`);

    const { error } = await supabase
        .from(tabela)
        .delete()
        .eq('id', idVenda);

    if (error) throw new Error(`Erro ao deletar: ${error.message}`);
    
    return true;
};