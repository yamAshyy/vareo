import { useState, useEffect, useMemo } from "react";
import { supabase } from "../../../supabase"; 

export default function useEstoqueCache() {
    const [listaProdutos, setListaProdutos] = useState([]);
    const [carregandoEstoque, setCarregandoEstoque] = useState(true); 
    const [statusCarregamento, setStatusCarregamento] = useState('Iniciando sistema...');

    useEffect(() => {
        const carregarDados = async () => {
            try {
                setStatusCarregamento('Autenticando usuário...');
                const { data: { user } } = await supabase.auth.getUser();
                
                if (!user) {
                    setStatusCarregamento('Usuário não logado.');
                    setCarregandoEstoque(false);
                    return;
                }

                const CACHE_KEY = `PDV_CACHE_PRODUTOS_${user.id}`;

                // 1. TENTATIVA DE CARREGAMENTO RÁPIDO (CACHE)
                const cacheSalvo = localStorage.getItem(CACHE_KEY);
                let carregouDoCache = false;

                if (cacheSalvo) {
                    try {
                        const produtosCache = JSON.parse(cacheSalvo);
                        if (Array.isArray(produtosCache) && produtosCache.length > 0) {
                            setListaProdutos(produtosCache);
                            setStatusCarregamento('Produtos carregados do cache.');
                            carregouDoCache = true;
                            setCarregandoEstoque(false); 
                        }
                    } catch (e) {
                        console.warn("Cache inválido.");
                    }
                }

                // 2. BUSCA NO BANCO (BACKGROUND)
                const fetchProdutos = async () => {
                    const { data, error } = await supabase
                        .from('products')
                        .select('id, barcode, name, price, stock, code') 
                        .eq('user_id', user.id);

                    if (error) return;

                    const produtosFormatados = data.map(item => ({
                        id: item.id,
                        barcode: item.barcode ? String(item.barcode).trim() : null,
                        name: item.name,            
                        price: parseFloat(item.price) || 0,
                        stock: parseInt(item.stock) || 0,
                        code: item.code
                    }));

                    setListaProdutos(produtosFormatados);
                    localStorage.setItem(CACHE_KEY, JSON.stringify(produtosFormatados));
                    setCarregandoEstoque(false);
                };

                await fetchProdutos();

                // 3. REALTIME
                const channel = supabase
                    .channel('mudancas-estoque')
                    .on('postgres_changes', { event: '*', schema: 'public', table: 'products', filter: `user_id=eq.${user.id}` }, 
                    () => fetchProdutos())
                    .subscribe();

                return () => { supabase.removeChannel(channel); };

            } catch (err) {
                setCarregandoEstoque(false);
            }
        };

        carregarDados();
    }, []);

    // Criamos o mapa de busca rápida
    const mapaProdutos = useMemo(() => {
        const mapa = {};
        listaProdutos.forEach(prod => {
            if (prod.barcode) {
                mapa[String(prod.barcode).trim()] = prod;
            }
        });
        return mapa;
    }, [listaProdutos]);

    return { 
        listaProdutos, // <--- AQUI ESTÁ A CORREÇÃO PRINCIPAL
        mapaProdutos, 
        carregandoEstoque, 
        statusCarregamento, 
        totalCarregado: listaProdutos.length 
    };
}