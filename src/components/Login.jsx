import React, { useState } from 'react'


export default function Login(){
const [email, setEmail] = useState('')
const [password, setPassword] = useState('')
const [error, setError] = useState('')
const [logged, setLogged] = useState(false)


function submit(e){
e.preventDefault()
setError('')
if(!email.includes('@') || password.length < 4){
setError('Email ou senha inválidos')
return
}
// Simula login bem-sucedido
setLogged(true)
}


if(logged) return (
<div className="logged">
<h2>Bem-vindo, {email.split('@')[0]}</h2>
<p>Vareo está pronto. (Isso é apenas demo)</p>
<button onClick={()=>setLogged(false)}>Sair</button>
</div>
)


return (
<div className="login-wrap">
<div className="login-card">
<div className="brand">Vareo</div>
<form onSubmit={submit} className="login-form">
<label>Email</label>
<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="seu@exemplo.com" />
<label>Senha</label>
<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="senha" />
{error && <div className="error">{error}</div>}
<button className="btn">Entrar</button>
</form>
<div className="help">Não possui conta? <a href="#">Criar conta</a></div>
</div>
</div>
)
}