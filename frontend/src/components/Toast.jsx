import React from 'react';
import PropTypes from 'prop-types';
import { useI18n } from '../i18n/I18nContext';

/**
 * Componente Toast acessível para exibição de alertas do sistema.
 * 
 * Atende às diretrizes WCAG 2.1 AA:
 * - Região de live region com role="alert" / aria-live="assertive" para erros críticos
 * - role="status" / aria-live="polite" para mensagens informativas e de sucesso
 * - Botão de fechamento acessível por teclado (Tab + Enter/Espaço) com aria-label explícito
 */
export default function Toast({ toasts, onRemove }) {
  const { t } = useI18n();
  if (!toasts || !toasts.length) return null;

  return (
    <div className="toast-container" role="region" aria-label={t('geral.aviso')}>
      {toasts.map((item) => {
        const isError = item.tipo === 'error';
        const role = isError ? 'alert' : 'status';
        const ariaLive = isError ? 'assertive' : 'polite';

        return (
          <article
            key={item.id}
            className={`toast ${item.tipo || 'info'}`}
            role={role}
            aria-live={ariaLive}
          >
            <span className="toast-icon" aria-hidden="true">
              {item.tipo === 'success' ? '✅' : isError ? '❌' : item.tipo === 'warning' ? '⚠️' : 'ℹ️'}
            </span>
            <div className="toast-message">{item.mensagem}</div>
            <button
              type="button"
              className="toast-close-btn"
              onClick={() => onRemove(item.id)}
              aria-label={t('geral.fecharNotificacaoAria')}
              title={t('geral.fecharNotificacaoAria')}
            >
              ✕
            </button>
          </article>
        );
      })}
    </div>
  );
}

Toast.propTypes = {
  toasts: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      mensagem: PropTypes.string.isRequired,
      tipo: PropTypes.oneOf(['success', 'error', 'warning', 'info']),
    })
  ),
  onRemove: PropTypes.func.isRequired,
};
