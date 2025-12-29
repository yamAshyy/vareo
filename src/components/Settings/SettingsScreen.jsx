import React, { useState, useEffect } from "react";
import "./settingsScreen.css";

// Importa a função separada e o cliente supabase
import SettingsReimport from "./SettingsReimport"; 
import { supabase } from "../../supabase"; // Certifique-se que o caminho está correto

export default function SettingsScreen({ onClose, userDisplayName }) {
  const [activeTab, setActiveTab] = useState("assinatura");
  const [logoPreview, setLogoPreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [userId, setUserId] = useState(null);
  const [printerName, setPrinterName] = useState("");


  // --- BUSCAR LOGO DO BANCO AO CARREGAR ---
  useEffect(() => {
    const carregarDadosIniciais = async () => {
        const { data } = await supabase
  .from('profiles')
  .select('logo_url, printer_name')
  .eq('id', user.id)
  .single();

if (data?.logo_url) setLogoPreview(data.logo_url);
if (data?.printer_name) setPrinterName(data.printer_name);

    };
    carregarDadosIniciais();
  }, []);

  // --- SALVAR NO BANCO DE DADOS (SUPABASE) ---
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !userId) return;

    setIsUploading(true);

    try {
        const fileExt = file.name.split('.').pop();
        const fileName = `${userId}/logo_${Date.now()}.${fileExt}`;

        // 1. Upload para o Storage (Bucket: logos)
        const { error: uploadError } = await supabase.storage
            .from('logos')
            .upload(fileName, file, { upsert: true });

        if (uploadError) throw uploadError;

        // 2. Pegar a URL pública
        const { data: { publicUrl } } = supabase.storage
            .from('logos')
            .getPublicUrl(fileName);

        // 3. Salvar URL na tabela 'profiles'
        const { error: dbError } = await supabase
            .from('profiles')
            .upsert({ 
                id: userId, 
                logo_url: publicUrl,
                updated_at: new Date() 
            });

        if (dbError) throw dbError;

        // 4. Atualizar interface
        setLogoPreview(publicUrl);
        window.dispatchEvent(new Event('pdv-logo-updated'));
        
    } catch (error) {
        console.error("Erro ao salvar logo:", error);
        alert("Erro ao salvar imagem no servidor.");
    } finally {
        setIsUploading(false);
    }
  };

  const handleSavePrinter = async (value) => {
  setPrinterName(value);

  if (!userId) return;

  await supabase
    .from("profiles")
    .update({
      printer_name: value,
      updated_at: new Date()
    })
    .eq("id", userId);
};


  // --- REMOVER DO BANCO ---
  const handleRemoveLogo = async () => {
      if (!userId) return;
      if (!window.confirm("Deseja remover a logo?")) return;

      setIsUploading(true);
      try {
          const { error } = await supabase
            .from('profiles')
            .update({ logo_url: null })
            .eq('id', userId);

          if (error) throw error;

          setLogoPreview(null);
          window.dispatchEvent(new Event('pdv-logo-updated'));
      } catch (error) {
          alert("Erro ao remover logo.");
      } finally {
          setIsUploading(false);
      }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "assinatura":
        return (
          <div className="settings-content-fade">
            <h2 className="section-title">Minha Assinatura</h2>
            <span className="section-subtitle">Gerencie seu plano e pagamentos</span>
            
            <div className="settings-card">
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                  <div>
                    <span style={{background:'#eef2ff', color:'#4f46e5', fontWeight:'800', fontSize:'12px', padding:'5px 10px', borderRadius:'6px', letterSpacing:'1px'}}>PLANO MENSAL</span>
                    <h3 style={{margin:'15px 0 5px 0', color:'#1e293b'}}>Vareo Steam</h3>
                    <p style={{color:'#64748b', fontSize:'14px'}}>Tudo liberado.</p>
                  </div>
                  <div style={{textAlign:'right'}}>
                      <h2 style={{color:'#1e293b', fontSize:'28px', margin:0}}>R$ 50<small style={{fontSize:'14px', color:'#94a3b8'}}>/mês</small></h2>
                  </div>
              </div>
              <div style={{height:'1px', background:'#f1f5f9', margin:'20px 0'}}></div>
              <button className="btn-primary" style={{width:'100%'}}>Fazer Upgrade para PRO</button>
            </div>
          </div>
        );

      case "cobrancas":
        return (
          <div className="settings-content-fade">
            <h2 className="section-title">Faturas & Cobranças</h2>
            <span className="section-subtitle">Histórico de pagamentos realizados</span>
            
            <div className="settings-card" style={{display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'50px'}}>
              <div style={{width:'60px', height:'60px', background:'#f1f5f9', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'24px', color:'#94a3b8', marginBottom:'15px'}}>
                  <i className="fa-regular fa-file-lines"></i>
              </div>
              <p style={{color:'#64748b', fontWeight:'500'}}>Nenhuma fatura encontrada.</p>
              <button className="btn-secondary" style={{marginTop:'15px'}}>Adicionar Cartão de Crédito</button>
            </div>
          </div>
        );

      case "impressao":
        return (
          <div className="control-group-row">
  <div className="text-col">
    <label>Nome da Impressora</label>
    <span className="sub-label">
      Deve ser exatamente igual ao nome do Windows.
    </span>
  </div>

  <input
    type="text"
    placeholder="Ex: POS-80, Elgin i9, Epson TM-T20"
    value={printerName}
    onChange={(e) => handleSavePrinter(e.target.value)}
    style={{
      padding: "8px",
      borderRadius: "6px",
      border: "1px solid #cbd5e1",
      width: "260px"
    }}
  />
</div>

        );
      
      case "reimportacao":
        return <SettingsReimport />;

      case "tela":
        return (
          <div className="settings-content-fade">
            <h2 className="section-title">Tela & Interface</h2>
            <span className="section-subtitle">Personalize sua experiência visual</span>
            
            <div className="settings-card">
                <div className="control-group-row">
                <div className="text-col">
                    <label>Modo Escuro</label>
                    <span className="sub-label">Alternar para tema escuro (Dark Mode).</span>
                </div>
                <input type="checkbox" className="toggle-switch" />
                </div>

                <div className="control-group-row">
                <div className="text-col">
                    <label>Modo Kiosk (Tela Cheia)</label>
                    <span className="sub-label">Ocultar barras do navegador para evitar distrações.</span>
                </div>
                <input type="checkbox" className="toggle-switch" />
                </div>
            </div>
          </div>
        );

      case "aparencia":
        return (
            <div className="settings-content-fade">
                <h2 className="section-title">Aparência do PDV</h2>
                <span className="section-subtitle">Personalize a identidade visual do caixa</span>

                <div className="settings-card">
                    <h3 style={{fontSize:'16px', fontWeight:'700', color:'#1e293b', marginBottom:'15px'}}>Logo do Estabelecimento</h3>
                    <p style={{fontSize:'14px', color:'#64748b', marginBottom:'20px'}}>
                        Esta imagem aparecerá no topo do painel direito (acima do subtotal).
                    </p>

                    <div className="upload-area" style={{padding:'20px', position:'relative'}}>
                        {/* Indicador de carregamento */}
                        {isUploading && (
                            <div style={{position:'absolute', top:0, left:0, width:'100%', height:'100%', background:'rgba(255,255,255,0.7)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:2, borderRadius:'16px'}}>
                                <i className="fa-solid fa-circle-notch fa-spin" style={{fontSize:'24px', color:'#4f46e5'}}></i>
                            </div>
                        )}

                        {logoPreview ? (
                            <div style={{display:'flex', flexDirection:'column', alignItems:'center'}}>
                                <img 
                                    src={logoPreview} 
                                    alt="Logo Preview" 
                                    style={{maxWidth:'200px', maxHeight:'100px', objectFit:'contain', marginBottom:'15px', border:'1px solid #e2e8f0', borderRadius:'8px'}} 
                                />
                                <div style={{display:'flex', gap:'10px'}}>
                                    <label className="btn-secondary" style={{display:'inline-block', cursor:'pointer'}}>
                                        Trocar Imagem
                                        <input type="file" accept="image/*" onChange={handleImageUpload} style={{display:'none'}} />
                                    </label>
                                    <button className="btn-secondary" onClick={handleRemoveLogo} style={{color:'#ef4444', borderColor:'#fecaca', background:'#fef2f2'}}>
                                        Remover
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <i className="fa-regular fa-image icon-upload" style={{fontSize:'30px'}}></i>
                                <label className="btn-primary" style={{display:'inline-block', cursor:'pointer', marginTop:'10px'}}>
                                    Enviar Logo
                                    <input type="file" accept="image/*" onChange={handleImageUpload} style={{display:'none'}} />
                                </label>
                                <p style={{fontSize:'12px', color:'#94a3b8', marginTop:'10px'}}>Recomendado: PNG ou JPG transparente</p>
                            </>
                        )}
                    </div>
                </div>
            </div>
        );

      default: return null;
    }
  };

  return (
    <div className="settings-overlay">
      <div className="settings-container">
        
        {/* SIDEBAR */}
        <aside className="settings-sidebar">
          <div className="user-mini-profile">
             <div className="mini-avatar">{userDisplayName?.charAt(0)}</div>
             <div style={{display:'flex', flexDirection:'column'}}>
                <span className="mini-name">{userDisplayName || 'Usuário'}</span>
                <span style={{fontSize:'12px', color:'#94a3b8'}}>Gerente</span>
             </div>
          </div>

          <div className="sidebar-group">
            <span className="group-header">FINANCEIRO</span>
            <button className={`sidebar-item ${activeTab==='assinatura'?'active':''}`} onClick={()=>setActiveTab('assinatura')}>
                <i className="fa-solid fa-star"></i> Assinatura
            </button>
            <button className={`sidebar-item ${activeTab==='cobrancas'?'active':''}`} onClick={()=>setActiveTab('cobrancas')}>
                <i className="fa-regular fa-credit-card"></i> Cobranças
            </button>
          </div>

          <div className="sidebar-divider"></div>

          <div className="sidebar-group">
            <span className="group-header">SISTEMA</span>
            <button className={`sidebar-item ${activeTab==='aparencia'?'active':''}`} onClick={()=>setActiveTab('aparencia')}>
                <i className="fa-solid fa-palette"></i> Aparência
            </button>
            <button className={`sidebar-item ${activeTab==='impressao'?'active':''}`} onClick={()=>setActiveTab('impressao')}>
                <i className="fa-solid fa-print"></i> Impressão
            </button>
            <button className={`sidebar-item ${activeTab==='tela'?'active':''}`} onClick={()=>setActiveTab('tela')}>
                <i className="fa-solid fa-desktop"></i> Tela
            </button>
            <button className={`sidebar-item ${activeTab==='reimportacao'?'active':''}`} onClick={()=>setActiveTab('reimportacao')}>
                <i className="fa-solid fa-database"></i> Dados & Backup
            </button>
          </div>
          
          <button className="sidebar-item logout-item" onClick={onClose}>
             <i className="fa-solid fa-arrow-left"></i> Voltar
          </button>
        </aside>

        {/* CONTEÚDO */}
        <main className="settings-main">
          {renderContent()}
          <div className="close-btn-circle" onClick={onClose} title="Fechar (ESC)">
            <i className="fa-solid fa-xmark"></i>
          </div>
        </main>
      </div>
    </div>
  );
}