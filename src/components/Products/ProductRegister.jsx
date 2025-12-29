import React, { useState, useEffect } from "react";
import { supabase } from "../../supabase"; 
import "./ProductRegister.css";

export default function ProductRegister({ user, onClose, onSaved, productToEdit }) {
  const [loading, setLoading] = useState(false);
  
  // Estado do formulário
  const [formData, setFormData] = useState({
    Codigo: "",
    Descricao: "",
    CodigoBarras: "",
    PrecoVenda: "",
    EstoqueAtual: "",
    Grupo: "Geral",
    Unidade: "UN",
    PrecoCompra: "",
    Lucro: "",
    PrecoAtacado: "",
    VenderEmReais: false,
    Inativo: false
  });

  // Fecha com ESC
  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  // Carrega dados na edição ou gera código no cadastro
  useEffect(() => {
    if (productToEdit) {
        setFormData({
            ...productToEdit, 
            Codigo: productToEdit.code,          
            Descricao: productToEdit.name,       
            CodigoBarras: productToEdit.barcode, 
            PrecoVenda: productToEdit.price,     
            EstoqueAtual: productToEdit.stock,   
            Grupo: productToEdit.group_name || "Geral", 
            Unidade: productToEdit.unit || "UN",        
            PrecoCompra: productToEdit.cost_price || "",
        });
    } else {
        async function fetchNextCode() {
            if (!user) return;
            try {
                const { data, error } = await supabase
                    .from('products')
                    .select('code')
                    .eq('user_id', user.id)
                    .order('code', { ascending: false })
                    .limit(1);

                if (error) throw error;
                const ultimoCodigo = (data && data.length > 0) ? data[0].code : 0;
                setFormData(prev => ({ ...prev, Codigo: ultimoCodigo + 1 }));
            } catch (error) {
                console.error("Erro ao buscar código:", error);
                setFormData(prev => ({ ...prev, Codigo: 1 }));
            }
        }
        fetchNextCode();
    }
  }, [user, productToEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let valorFinal = value;

    if (name === "Descricao") valorFinal = value.toUpperCase();
    else if (type === "checkbox") valorFinal = checked;

    setFormData({ ...formData, [name]: valorFinal });
  };

  // --- AQUI ESTÁ A CORREÇÃO PRINCIPAL ---
  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dataHoraAtual = new Date().toISOString();

      // Prepara os dados para enviar ao banco
      const dataToSave = {
        user_id: user.id,
        code: parseInt(formData.Codigo) || 0,
        name: formData.Descricao,
        barcode: formData.CodigoBarras,
        price: parseFloat(formData.PrecoVenda) || 0,
        stock: parseInt(formData.EstoqueAtual) || 0,
        group_name: formData.Grupo,
        unit: formData.Unidade,
        cost_price: parseFloat(formData.PrecoCompra) || 0,
        updated_at: dataHoraAtual // Atualiza a data de modificação
      };

      if (productToEdit) {
        // --- MODO EDIÇÃO ---
        // Usamos .select() ao final para pegar o objeto COMPLETO do banco (incluindo created_at)
        const { data, error } = await supabase
            .from('products')
            .update(dataToSave)
            .eq('id', productToEdit.id)
            .select() // <--- O SEGREDO: Pede pro banco devolver a linha atualizada
            .single();

        if (error) throw error;

        // Passa o dado vindo direto do banco (data) para a tela principal
        // Assim garantimos que created_at vem junto.
        if(onSaved) onSaved(data, 'update');

      } else {
        // --- MODO CRIAÇÃO ---
        const { data, error } = await supabase
            .from('products')
            .insert([dataToSave])
            .select()
            .single();

        if (error) throw error;
        
        if(onSaved) onSaved(data, 'create');
      }
      
      onClose(); 
    } catch (error) {
      console.error(error);
      alert("Erro ao salvar: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-overlay">
      <div className="register-modal-box">
         
         <div className="modal-header">
            <h2>{productToEdit ? "Editar Produto" : "Cadastro de Produto"}</h2>
            <span className="subtitle">Pressione ESC para sair</span>
         </div>

         <form onSubmit={handleSave} className="form-grid">
            <div className="form-row">
                <div className="form-group col-small">
                    <label>Código</label>
                    <input 
                        name="Codigo" 
                        value={formData.Codigo} 
                        readOnly={true} 
                        disabled={true} 
                        className="input-disabled"
                        style={{textAlign:'center', fontWeight: 'bold'}}
                    />
                </div>
                <div className="form-group col-fill">
                    <label>Descrição do Produto*</label>
                    <input 
                        name="Descricao" 
                        value={formData.Descricao} 
                        onChange={handleChange} 
                        required 
                        autoFocus
                        placeholder="EX: COCA COLA 2L" 
                    />
                </div>
            </div>

            <div className="form-row">
                <div className="form-group col-3">
                    <label>Cód. Barras*</label>
                    <input name="CodigoBarras" value={formData.CodigoBarras} onChange={handleChange} />
                </div>
                <div className="form-group col-3">
                    <label>Preço Venda (R$)*</label>
                    <input type="number" step="0.01" name="PrecoVenda" value={formData.PrecoVenda} onChange={handleChange} required />
                </div>
                <div className="form-group col-3">
                    <label>Estoque Atual*</label>
                    <input type="number" name="EstoqueAtual" value={formData.EstoqueAtual} onChange={handleChange} required />
                </div>
            </div>

            <div className="form-row">
                <div className="form-group col-3">
                    <label>Estoque Atacado</label>
                    <input type="number" name="EstoqueAtacado" value={formData.EstoqueAtacado} onChange={handleChange} />
                </div>
                <div className="form-group col-3">
                    <label>Grupo*</label>
                    <select name="Grupo" value={formData.Grupo} onChange={handleChange}>
                        <option value="Geral">Geral</option>
                        <option value="Bebidas">Bebidas</option>
                        <option value="Comida">Comida</option>
                        <option value="Outros">Outros</option>
                    </select>
                </div>
                <div className="form-group col-3">
                    <label>Unidade*</label>
                    <select name="Unidade" value={formData.Unidade} onChange={handleChange}>
                        <option value="UN">UN</option>
                        <option value="KG">KG</option>
                        <option value="L">L</option>
                    </select>
                </div>
            </div>

            <div className="form-row">
                <div className="form-group col-3">
                    <label>Preço Compra</label>
                    <input type="number" step="0.01" name="PrecoCompra" value={formData.PrecoCompra} onChange={handleChange} />
                </div>
                <div className="form-group col-3">
                    <label>% Lucro</label>
                    <input type="number" step="0.01" name="Lucro" value={formData.Lucro} onChange={handleChange} />
                </div>
                <div className="form-group col-3">
                    <label>Preço Atacado</label>
                    <input type="number" step="0.01" name="PrecoAtacado" value={formData.PrecoAtacado} onChange={handleChange} />
                </div>
            </div>

            <div className="checkbox-row">
                <label className="checkbox-item">
                    <input type="checkbox" name="VenderEmReais" checked={formData.VenderEmReais} onChange={handleChange} />
                    Vender em R$
                </label>
                <label className="checkbox-item">
                    <input type="checkbox" name="Inativo" checked={formData.Inativo} onChange={handleChange} />
                    Inativo
                </label>
            </div>

            <div className="btn-submit-container">
               <button type="submit" className="btn-save-custom" disabled={loading}>
                 {loading ? "Salvando..." : (productToEdit ? "SALVAR ALTERAÇÕES" : "CADASTRAR PRODUTO")}
               </button>
            </div>

         </form>
      </div>
    </div>
  );
}