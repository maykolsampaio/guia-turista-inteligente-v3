import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { translations } from './translations';
import { getIdiomaAtual, setIdiomaAtual as setApiIdioma } from '../services/api';

const I18nContext = createContext(null);

export function traduzirChave(caminho, params = {}, idioma = 'pt-BR') {
  const dicionario = translations[idioma] || translations['pt-BR'];
  const partes = caminho.split('.');
  let atual = dicionario;
  for (const parte of partes) {
    if (atual && typeof atual === 'object' && parte in atual) {
      atual = atual[parte];
    } else {
      // Fallback gracioso para pt-BR
      let fallback = translations['pt-BR'];
      for (const p of partes) {
        if (fallback && typeof fallback === 'object' && p in fallback) {
          fallback = fallback[p];
        } else {
          return caminho;
        }
      }
      atual = fallback;
      break;
    }
  }
  if (typeof atual !== 'string') return caminho;

  let resultado = atual;
  for (const [k, v] of Object.entries(params)) {
    resultado = resultado.replace(new RegExp(`{${k}}`, 'g'), String(v));
  }
  return resultado;
}

export function I18nProvider({ children }) {
  const [idioma, setIdiomaState] = useState(() => (typeof getIdiomaAtual === 'function' ? getIdiomaAtual() : 'pt-BR') || 'pt-BR');

  const setIdioma = useCallback((novoIdioma) => {
    setIdiomaState(novoIdioma);
    if (typeof setApiIdioma === 'function') {
      setApiIdioma(novoIdioma);
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = novoIdioma.split('-')[0];
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = idioma.split('-')[0];
    }
  }, [idioma]);

  const t = useCallback(
    (caminho, params = {}) => traduzirChave(caminho, params, idioma),
    [idioma]
  );

  const value = useMemo(
    () => ({
      idioma,
      setIdioma,
      t,
    }),
    [idioma, setIdioma, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    const idiomaAtual = (typeof getIdiomaAtual === 'function' ? getIdiomaAtual() : 'pt-BR') || 'pt-BR';
    return {
      idioma: idiomaAtual,
      setIdioma: typeof setApiIdioma === 'function' ? setApiIdioma : () => {},
      t: (caminho, params) => traduzirChave(caminho, params, idiomaAtual),
    };
  }
  return ctx;
}
