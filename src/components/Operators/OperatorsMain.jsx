import React, { useState } from "react";
import OperatorsAuth from "./OperatorsAuth";
import OperatorsManager from "./OperatorsManager";

export default function OperatorsMain({ onClose }) {
  const [isAuthorized, setIsAuthorized] = useState(false);

  // Se NÃO autorizado, mostra Tela de Bloqueio (CSS vidro)
  if (!isAuthorized) {
    return (
      <OperatorsAuth 
        onClose={onClose} 
        onAuthorized={() => setIsAuthorized(true)} 
      />
    );
  }

  // Se autorizado, mostra Tela de Gestão (CSS tela cheia sólida)
  return (
    <OperatorsManager 
      onClose={onClose} 
    />
  );
}