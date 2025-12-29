import { supabase } from "../../../../supabase";
import { atualizarEstoque, salvarCancelamentos } from "./relatorioService"; 

const OFFLINE_QUEUE_KEY = "PDV_VENDAS_OFFLINE_QUEUE";

export const gerarCodigoRecibo = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 12; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

export const montarDadosDaVenda = (dados) => {
    return {
        sessaoId: dados.sessaoId,
        codigoRecibo: dados.codigoRecibo,
        operador: dados.operador,
        pagamentos: dados.pagamentos,
        itens: dados.itensVenda, // Lista com name, price, quantity, total, barcode
        itensCancelados: dados.itensCancelados, 
        financeiro: {
            subtotalVenda: dados.subtotal,
            totalPago: dados.totalPago,
            troco: dados.troco,
            restante: dados.restante
        }
    }; 
};

// --- LÓGICA OFFLINE ---
const salvarNaFilaOffline = (dadosVenda) => {
    try {
        const filaAtual = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
        const vendaSegura = {
            ...dadosVenda,
            _localId: Date.now() + Math.random().toString(36).substr(2, 9),
            offline_timestamp: new Date().toISOString()
        };
        filaAtual.push(vendaSegura);
        localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(filaAtual));
        return true;
    } catch (e) {
        throw new Error("Erro ao salvar offline.");
    }
};

export const processarFilaOffline = async (onProgress) => {
    const fila = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
    const total = fila.length;
    if (total === 0) return 0;

    let processados = 0;
    const resultados = await Promise.all(fila.map(async (venda) => {
        try {
            await salvarVendaFirestore(venda, true); 
            processados++;
            if (onProgress) onProgress(Math.round((processados / total) * 100), `Sincronizando ${venda.codigoRecibo}...`);
            return { sucesso: true, id: venda._localId };
        } catch (error) {
            return { sucesso: false, id: venda._localId };
        }
    }));

    const idsSucesso = new Set(resultados.filter(r => r.sucesso).map(r => r.id));
    const filaRestante = fila.filter(v => !idsSucesso.has(v._localId));
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(filaRestante));
    return idsSucesso.size;
};

export const getQuantidadeVendasOffline = () => {
    return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]').length;
};

// --- SALVAMENTO NO SUPABASE ---
export const salvarVendaFirestore = async (dadosVenda, forcarOnline = false) => {
    if (!navigator.onLine && !forcarOnline) return salvarNaFilaOffline(dadosVenda);

    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user;
    if (!user) throw new Error("Usuário não autenticado.");

    try {
        // 1. Inserir Recibo
        const { data: recibo, error: erroRecibo } = await supabase
            .from('receipts')
            .insert([{
                user_id: user.id,
                session_id: dadosVenda.sessaoId ? parseInt(dadosVenda.sessaoId) : null,
                receipt_code: dadosVenda.codigoRecibo,
                total_amount: parseFloat(dadosVenda.financeiro.subtotalVenda),
                payment_method: dadosVenda.pagamentos?.[0]?.metodo || "Misto",
                change_amount: parseFloat(dadosVenda.financeiro.troco),
                operator_name: dadosVenda.operador,
                created_at: dadosVenda.offline_timestamp || new Date().toISOString()
            }])
            .select('id').single();

        if (erroRecibo) throw erroRecibo;

        // 2. Inserir Itens (Usando nomes em inglês do objeto e do banco)
        if (dadosVenda.itens?.length > 0) {
            const itensPayload = dadosVenda.itens.map(item => ({
                sale_id: recibo.id, 
                product_id: item.id ? parseInt(item.id) : null, 
                product_name: item.name,      // Mapeia name para product_name
                quantity: parseInt(item.quantity),
                unit_price: parseFloat(item.price), // Mapeia price para unit_price
                total_price: parseFloat(item.total), // Mapeia total para total_price
                user_id: user.id
            }));
            const { error: erroItens } = await supabase.from('sale_items').insert(itensPayload);
            if (erroItens) throw erroItens;
        }

        await atualizarEstoque(dadosVenda.itens);
        if (dadosVenda.itensCancelados?.length > 0) {
            await salvarCancelamentos(dadosVenda.itensCancelados, dadosVenda.operador);
        }
        return true;
    } catch (error) {
        if (!forcarOnline && (error.message.includes('fetch') || error.message.includes('network'))) {
             return salvarNaFilaOffline(dadosVenda);
        }
        throw error; 
    }
};

export const salvarVendaCanceladaTotal = async (dadosVenda) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
        const { data: recibo, error: erroRecibo } = await supabase
            .from('canceled_receipts')
            .insert([{
                user_id: user.id,
                session_id: dadosVenda.sessaoId ? parseInt(dadosVenda.sessaoId) : null,
                receipt_code: dadosVenda.codigoRecibo,
                total_amount: parseFloat(dadosVenda.financeiro.subtotalVenda),
                operator_name: dadosVenda.operador,
                created_at: new Date().toISOString()
            }])
            .select('id').single();

        if (erroRecibo) throw erroRecibo;
        
        const itensPayload = dadosVenda.itens.map(item => ({
            canceled_receipt_id: recibo.id,
            product_id: item.id ? parseInt(item.id) : null,
            product_name: item.name,
            quantity: parseInt(item.quantity),
            unit_price: parseFloat(item.price),
            total_price: parseFloat(item.total),
            user_id: user.id
        }));
        await supabase.from('canceled_items').insert(itensPayload);
    } catch (e) { console.error("Erro cancelamento:", e); }
};