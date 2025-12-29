import { supabase } from "../../../../supabase";

// 1. ABERTURA DE CAIXA
export const salvarAberturaCaixa = async (nomeOperador, valorInicial) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Login necessário.");

    // Tenta achar ID do operador
    const { data: opData } = await supabase
        .from('operators')
        .select('id')
        .eq('user_id', user.id)
        .eq('name', nomeOperador)
        .single();

    // Cria a sessão
    const { data, error } = await supabase
        .from('sessions')
        .insert([{
            user_id: user.id,
            operator_id: opData?.id || null, 
            opening_value: parseFloat(valorInicial),
            status: 'ABERTO',
            opening_date: new Date().toISOString()
        }])
        .select();

    if (error) throw error;
    return data[0].id;
};

// 2. MOVIMENTAÇÃO (Sangria/Reforço)
export const salvarMovimentacaoCaixa = async (sessaoId, tipo, valor, motivo, operador) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!sessaoId || !user) return;

    // Supondo que você tenha uma tabela 'box_movements', senão apenas loga
    // Se não tiver tabela criada, apenas retorna true para não travar o PDV
    try {
        await supabase.from('box_movements').insert([{
            user_id: user.id,
            session_id: parseInt(sessaoId),
            type: tipo, // 'SANGRIA' ou 'REFORCO' (ou 'SUPRIMENTO')
            amount: parseFloat(valor),
            reason: motivo,
            operator_name: operador,
            created_at: new Date().toISOString()
        }]);
    } catch (e) {
        console.warn("Tabela de movimentação não encontrada ou erro ao salvar:", e);
    }
    return true;
};

// 3. CALCULAR TOTAIS PARA FECHAMENTO
export const calcularResumoFechamento = async (sessaoId) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!sessaoId) return null;
    
    // Busca vendas desta sessão na tabela 'receipts'
    const { data: vendas, error } = await supabase
        .from('receipts')
        .select('total_amount, payment_method')
        .eq('user_id', user.id)
        .eq('session_id', sessaoId);

    if (error) {
        console.error("Erro ao calcular totais:", error);
        return null;
    }

    let totalDinheiro = 0;
    let totalCartao = 0;
    let totalPix = 0;
    let totalGeral = 0;

    vendas.forEach(venda => {
        const valor = parseFloat(venda.total_amount || 0);
        const metodo = venda.payment_method || '';

        if (metodo.includes('Dinheiro')) totalDinheiro += valor;
        else if (metodo.includes('Cartão') || metodo.includes('Crédito') || metodo.includes('Débito')) totalCartao += valor;
        else if (metodo.includes('Pix')) totalPix += valor;
        else totalGeral += valor; // Outros métodos entram no geral mas não especificamos na gaveta física
    });
    
    // Recalcula total geral garantido
    totalGeral = totalDinheiro + totalCartao + totalPix; // Ajuste conforme sua lógica de "Outros"

    return {
        vendas: {
            dinheiro: totalDinheiro,
            cartao: totalCartao,
            pix: totalPix,
            total: totalGeral
        },
        movimentacoes: { sangria: 0, reforco: 0 } // Se implementar tabela, busque aqui
    };
};

// 4. FECHAR CAIXA
export const fecharCaixaNoBanco = async (sessaoId, resumoFinal, valorInformado) => {
    const { error } = await supabase
        .from('sessions')
        .update({
            status: 'FECHADO',
            closing_value: parseFloat(valorInformado),
            closing_date: new Date().toISOString() 
        })
        .eq('id', sessaoId);

    if (error) throw error;
};