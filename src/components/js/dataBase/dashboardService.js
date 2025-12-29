import { supabase } from "../../../supabase";

// 1. DADOS GRÁFICO (Semana atual)
export const getDadosGraficoSemanal = async (userId) => {
    const hoje = new Date();
    const seteDiasAtras = new Date();
    seteDiasAtras.setDate(hoje.getDate() - 6);

    const { data: vendas, error } = await supabase
        .from('receipts')
        .select('created_at, total_amount')
        .eq('user_id', userId)
        .gte('created_at', seteDiasAtras.toISOString().split('T')[0]);

    if (error) return [];

    const mapaDias = {};
    for (let i = 0; i < 7; i++) {
        const d = new Date();
        d.setDate(hoje.getDate() - i);
        const diaStr = d.toISOString().split('T')[0];
        mapaDias[diaStr] = 0;
    }

    if (vendas) {
        vendas.forEach(v => {
            const diaVenda = v.created_at.split('T')[0];
            if (mapaDias.hasOwnProperty(diaVenda)) {
                mapaDias[diaVenda] += v.total_amount;
            }
        });
    }

    const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return Object.keys(mapaDias).sort().map(dataIso => ({
        dia: diasSemana[new Date(dataIso).getDay()],
        total: mapaDias[dataIso]
    }));
};

// 2. ATIVIDADES RECENTES (Ordenado e Limitado a 5)
export const getAtividadesRecentes = async (userId) => {
    
    // Busca as últimas 10 vendas (margem de segurança)
    const { data: vendas } = await supabase
        .from('receipts')
        .select('id, created_at, total_amount, receipt_code')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10); 

    // Busca as últimas 10 sessões (margem de segurança)
    const { data: sessoes } = await supabase
        .from('sessions')
        .select('id, opening_date, closing_date, status, closing_value')
        .eq('user_id', userId)
        .order('opening_date', { ascending: false })
        .limit(10);

    const listaMista = [];

    // --- Processar Vendas ---
    if (vendas) {
        vendas.forEach(v => {
            listaMista.push({
                id: `v-${v.id}`,
                tipo: 'VENDA',
                titulo: `Venda #${v.receipt_code || v.id}`,
                valor: v.total_amount,
                data: v.created_at,
                cor: '#22c55e' // Verde
            });
        });
    }

    // --- Processar Sessões (Abertura e Fechamento) ---
    if (sessoes) {
        sessoes.forEach(s => {
            // Abertura
            if (s.opening_date) {
                listaMista.push({
                    id: `s-aberta-${s.id}`,
                    tipo: 'ABERTURA',
                    titulo: 'Caixa Aberto',
                    valor: null,
                    data: s.opening_date,
                    cor: '#3b82f6' // Azul
                });
            }

            // Fechamento
            if (s.status === 'FECHADO' && s.closing_date) {
                listaMista.push({
                    id: `s-fechada-${s.id}`,
                    tipo: 'FECHAMENTO',
                    titulo: 'Caixa Fechado',
                    valor: s.closing_value,
                    data: s.closing_date,
                    cor: '#ef4444' // Vermelho
                });
            }
        });
    }

    // --- ORDENAÇÃO EXATA ---
    // Converte datas para Timestamp numérico (milissegundos) para garantir a ordem
    listaMista.sort((a, b) => {
        return new Date(b.data).getTime() - new Date(a.data).getTime();
    });
    
    // --- LIMITE FINAL DE 5 ---
    return listaMista.slice(0, 5);
};