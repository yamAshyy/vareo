import React, { useState, useEffect, useRef } from "react";
import { supabase } from "../../supabase"; 
import "./settingsScreen.css";

export default function SettingsReimport() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [msg, setMsg] = useState("");
  
  // Tipos: 'produtos', 'vendas' (cupom fiscal), 'relatorios' (seu arquivo de totais por produto)
  const [importType, setImportType] = useState("produtos"); 
  const [clearDb, setClearDb] = useState(false);
  const [userId, setUserId] = useState(null);

  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setUserId(user.id);
    };
    getUser();
  }, []);

  // --- FORMATAÇÃO ---
  const parseCurrency = (value) => {
    if (typeof value === 'number') return value;
    if (!value) return 0;
    // Trata tanto "R$ 10,00" quanto strings numéricas simples
    return parseFloat(String(value).replace("R$", "").replace(/\./g, "").replace(",", ".").trim());
  };

  const parseDate = (dateStr) => {
    if (!dateStr) return new Date();
    try {
        // Formato esperado: "04/07/2025"
        const [day, month, year] = dateStr.trim().split("/");
        // Define hora 12:00 para evitar problemas de fuso horário voltando o dia
        return new Date(`${year}-${month}-${day}T12:00:00`); 
    } catch (e) {
        return new Date();
    }
  };

  // --- BOTÕES DE AÇÃO ---
  const handleSearchClick = () => {
    if (importType === 'produtos') {
        if (fileInputRef.current) fileInputRef.current.click();
    } else {
        // Tanto vendas quanto relatórios usam seleção de PASTA
        if (folderInputRef.current) folderInputRef.current.click();
    }
  };

  // --- LOOP PRINCIPAL ---
  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    const jsonFiles = files.filter(f => f.name.toLowerCase().endsWith('.json'));

    if (jsonFiles.length === 0) {
        alert("Nenhum arquivo .json encontrado.");
        return;
    }
    if (!userId) return;

    setLoading(true);
    setProgress(0);
    setMsg("Iniciando...");

    try {
      // 1. Limpeza opcional
      if (clearDb) {
        setMsg("Limpando banco de dados...");
        if (importType === "produtos") {
          await supabase.from("products").delete().eq("user_id", userId);
        } else {
          await supabase.from("receipts").delete().eq("user_id", userId);
        }
      }

      // 2. Mapear IDs dos produtos (Para vincular o que foi vendido ao cadastro)
      let productMap = {}; 
      if (importType !== "produtos") {
        setMsg("Mapeando catálogo...");
        const { data: prods } = await supabase.from("products").select("id, code, barcode").eq("user_id", userId);
        if (prods) {
          prods.forEach(p => { 
              // Mapeia por código de barras (prioridade no seu arquivo) e código interno
              if(p.barcode) productMap[String(p.barcode).trim()] = p.id;
              productMap[String(p.code)] = p.id; 
          });
        }
      }

      // 3. Processar arquivos
      let processedCount = 0;
      const totalFiles = jsonFiles.length;

      for (const file of jsonFiles) {
        try {
            const text = await file.text();
            const json = JSON.parse(text);

            if (importType === "produtos") {
              await processProducts(json);
            } else if (importType === "vendas") {
              await processReceipts(json, productMap);
            } else if (importType === "relatorios") {
              // AQUI É A NOVA FUNÇÃO
              await processProductReports(json, productMap, file.name);
            }
        } catch (err) {
            console.warn(`Erro no arquivo ${file.name}`, err);
        }

        processedCount++;
        if (processedCount % 5 === 0 || processedCount === totalFiles) {
            setProgress(Math.round((processedCount / totalFiles) * 100));
            setMsg(`Lendo: ${file.name}`);
        }
      }

      setMsg("Processo finalizado!");
      setProgress(100);

    } catch (error) {
      console.error(error);
      setMsg("Erro: " + error.message);
    } finally {
        if(progress === 100) setTimeout(() => setLoading(false), 2000);
    }
  };

  // --- PROCESSADORES ---

  const processProducts = async (data) => {
    if (!Array.isArray(data)) data = [data];
    const items = data.map(item => ({
      user_id: userId,
      name: item.Descricao || item.Nome,
      code: parseInt(item.Codigo || 0),
      barcode: item.CodigoBarras,
      group_name: item.Grupo,
      unit: item.Unidade || 'UND',
      price: parseCurrency(item.Preco || item.ValorUnitario),
      stock: parseInt(item.Estoque || 0),
      updated_at: new Date()
    }));
    if(items.length) await supabase.from("products").insert(items);
  };

  const processReceipts = async (data, map) => {
    // Função antiga para notas fiscais detalhadas
    if (!Array.isArray(data)) data = [data];
    for (const sale of data) {
      const { data: rec, error } = await supabase.from("receipts").insert({
            user_id: userId,
            receipt_code: sale.Codigo,
            created_at: parseDate(sale.Data),
            total_amount: parseCurrency(sale.Total),
            payment_method: "Importado",
        }).select().single();

      if (!error && sale.Itens) {
        const items = sale.Itens.map(i => ({
            sale_id: rec.id,
            user_id: userId,
            product_id: map[String(i.Codigo)] || null,
            product_name: i.Descricao,
            quantity: parseInt(String(i.Quantidade).replace(" UND","")),
            unit_price: parseCurrency(i.PrecoUnitario),
            total_price: parseCurrency(i.Total)
        }));
        await supabase.from("sale_items").insert(items);
      }
    }
  };

  // --- NOVA FUNÇÃO ESPECÍFICA PRO SEU ARQUIVO ---
  const processProductReports = async (dataArray, productMap, fileName) => {
    if (!Array.isArray(dataArray) || dataArray.length === 0) return;

    // 1. Descobrir a data do relatório (pega do primeiro item)
    const dataRef = dataArray[0].DataVenda; 
    const dateObj = parseDate(dataRef);

    // 2. Calcular o total vendido nesse dia
    let totalDayValue = 0;
    const itemsPrepared = [];

    for (const item of dataArray) {
        // Seus campos: QuantidadeVendida, ValorUnitario
        const qtd = parseFloat(item.QuantidadeVendida || 0);
        const preco = parseCurrency(item.ValorUnitario || 0);
        const totalItem = qtd * preco;
        
        totalDayValue += totalItem;

        itemsPrepared.push({
            // sale_id: vai ser preenchido depois
            user_id: userId,
            // Tenta achar o produto pelo código de barras que está no JSON
            product_id: productMap[String(item.CodigoBarras)] || null,
            product_name: item.Nome,
            quantity: qtd, 
            unit_price: preco,
            total_price: totalItem
        });
    }

    // 3. Criar um "Registro de Vendas do Dia" no banco
    // Isso é necessário porque todo item vendido precisa pertencer a uma "venda" (receipt)
    const { data: receipt, error } = await supabase
        .from("receipts")
        .insert({
            user_id: userId,
            receipt_code: `REL-${fileName.replace('.json','')}`, // Ex: REL-04-07-2025
            created_at: dateObj,
            total_amount: totalDayValue,
            payment_method: "Relatório Diário",
            operator_name: "Sistema"
        })
        .select()
        .single();

    if (error) {
        console.error("Erro ao criar recibo diário:", error);
        return;
    }

    // 4. Salvar os itens vendidos vinculados a esse dia
    const finalItems = itemsPrepared.map(i => ({
        ...i,
        sale_id: receipt.id
    }));

    const { error: errItems } = await supabase.from("sale_items").insert(finalItems);
    if (errItems) console.error("Erro ao salvar itens:", errItems);
  };

  return (
    <div className="settings-content-fade">
      <h2 className="section-title">Dados & Backup</h2>
      <span className="section-subtitle">Importação de Histórico</span>

      <div className="settings-card">
        
        {/* SELETOR DE 3 OPÇÕES */}
        <div style={{marginBottom: '25px'}}>
            <label style={{fontSize:'12px', fontWeight:'700', color:'#94a3b8', letterSpacing:'0.5px', textTransform:'uppercase'}}>
                TIPO DE ARQUIVO
            </label>
            <div style={{display:'flex', gap:'10px', marginTop:'8px'}}>
                <button 
                    className={`btn-type ${importType === 'produtos' ? 'active' : ''}`}
                    onClick={() => setImportType('produtos')}
                >
                    <i className="fa-solid fa-box"></i> Produtos
                </button>
                <button 
                    className={`btn-type ${importType === 'vendas' ? 'active' : ''}`}
                    onClick={() => setImportType('vendas')}
                >
                    <i className="fa-solid fa-file-invoice"></i> Notas Fiscais
                </button>
                <button 
                    className={`btn-type ${importType === 'relatorios' ? 'active' : ''}`}
                    onClick={() => setImportType('relatorios')}
                >
                    <i className="fa-solid fa-chart-pie"></i> Relatório Produtos
                </button>
            </div>
        </div>

        {/* DESCRIÇÃO DINÂMICA */}
        <div className="info-box">
            {importType === 'produtos' && <p>Importe seu catálogo inicial (Estoque, Preço, Código).</p>}
            {importType === 'vendas' && <p>Importe cupons fiscais detalhados (Venda por venda).</p>}
            {importType === 'relatorios' && <p>Importe arquivos de <strong>Fechamento Diário</strong> (Total vendido de cada produto no dia). Isso vai gerar o histórico de vendas.</p>}
        </div>

        {!loading && progress !== 100 && (
            <div className="upload-area">
                <i className={`fa-solid ${importType === 'produtos' ? 'fa-file-arrow-up' : 'fa-folder-tree'} icon-main`}></i>
                
                <h3 style={{fontSize:'16px', fontWeight:'600', color:'#334155', margin:'10px 0 5px 0'}}>
                    {importType === 'produtos' ? 'Carregar Arquivo JSON' : 'Carregar Pasta'}
                </h3>
                
                <p style={{fontSize:'13px', color:'#64748b', marginBottom:'20px'}}>
                   {importType === 'produtos' ? 'Selecione o arquivo produtos.json' : 'Selecione a pasta onde estão os arquivos do ano/mês'}
                </p>

                {/* Inputs Invisíveis */}
                <input type="file" ref={fileInputRef} accept=".json" style={{display:'none'}} onChange={handleFileUpload} />
                <input type="file" ref={folderInputRef} webkitdirectory="" directory="" multiple style={{display:'none'}} onChange={handleFileUpload} />

                <button className="btn-primary" onClick={handleSearchClick}>
                    {importType === 'produtos' ? 'Selecionar Arquivo' : 'Selecionar Pasta'}
                </button>
            </div>
        )}

        {/* LOADING */}
        {loading && (
            <div className="progress-container">
                <div className="progress-header">
                    <span style={{fontSize:'14px', fontWeight:'600', color:'#334155'}}>Importando...</span>
                    <span style={{fontSize:'14px', color:'#64748b'}}>{progress}%</span>
                </div>
                <div className="progress-track">
                    <div className="progress-fill" style={{width: `${progress}%`}}></div>
                </div>
                <p className="progress-msg"><i className="fa-solid fa-rotate fa-spin"></i> {msg}</p>
            </div>
        )}

        {/* SUCESSO */}
        {progress === 100 && (
            <div className="success-message">
                <i className="fa-solid fa-circle-check"></i>
                <div>
                    <strong>Tudo pronto!</strong>
                    <span>Seus dados foram salvos no banco de dados.</span>
                </div>
                <button onClick={() => { setProgress(0); setMsg(""); }}>Voltar</button>
            </div>
        )}

      </div>

      <div className="footer-options">
         <label className="checkbox-container">
            <input type="checkbox" checked={clearDb} onChange={(e) => setClearDb(e.target.checked)} />
            <span className="checkmark"></span>
            <div className="text">
                <span className="warning">Limpar dados antes de importar?</span>
                <small>Apaga todos os registros do tipo selecionado.</small>
            </div>
         </label>
      </div>
    </div>
  );
}