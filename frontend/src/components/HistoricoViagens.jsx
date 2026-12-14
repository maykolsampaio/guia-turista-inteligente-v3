import React, { useState, useEffect, useMemo, useRef } from 'react';
import PropTypes from 'prop-types';
import { useI18n } from '../i18n/I18nContext';

const ITENS_POR_PAGINA = 5;

export default function HistoricoViagens({
  viagens,
  onSelectViagem,
  onExcluirViagem,
  onRefresh,
  loading,
}) {
  const { t } = useI18n();
  const [paginaAtual, setPaginaAtual] = useState(1);

  // Ordena as viagens garantindo as mais recentes no topo
  const viagensOrdenadas = useMemo(() => {
    if (!Array.isArray(viagens)) return [];
    return [...viagens].sort((a, b) => {
      if (a?.criado_em && b?.criado_em) {
        return new Date(b.criado_em).getTime() - new Date(a.criado_em).getTime();
      }
      return 0;
    });
  }, [viagens]);

  const totalPaginas = Math.ceil(viagensOrdenadas.length / ITENS_POR_PAGINA) || 1;

  // Se novas viagens forem salvas, direciona para a página 1 para exibir a mais recente
  const viagensAnterioresLenRef = useRef(viagensOrdenadas.length);
  useEffect(() => {
    if (viagensOrdenadas.length > viagensAnterioresLenRef.current) {
      setPaginaAtual(1);
    }
    viagensAnterioresLenRef.current = viagensOrdenadas.length;
  }, [viagensOrdenadas.length]);

  // Se a exclusão de itens reduzir as páginas, ajusta a página atual para a última válida
  useEffect(() => {
    if (paginaAtual > totalPaginas) {
      setPaginaAtual(totalPaginas);
    }
  }, [totalPaginas, paginaAtual]);

  // Recorte da página atual: 5 itens por página
  const indiceInicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
  const viagensPaginadas = viagensOrdenadas.slice(indiceInicio, indiceInicio + ITENS_POR_PAGINA);

  // Gera a lista de números de páginas
  const obterNumerosPagina = () => {
    if (totalPaginas <= 7) {
      return Array.from({ length: totalPaginas }, (_, i) => i + 1);
    }
    const delta = 1;
    const range = [];
    for (let i = Math.max(2, paginaAtual - delta); i <= Math.min(totalPaginas - 1, paginaAtual + delta); i++) {
      range.push(i);
    }
    if (paginaAtual - delta > 2) {
      range.unshift('...');
    }
    if (paginaAtual + delta < totalPaginas - 1) {
      range.push('...');
    }
    range.unshift(1);
    range.push(totalPaginas);
    return range;
  };

  return (
    <section className="card sidebar-section" aria-labelledby="historico-titulo">
      <header className="card-header" style={{ marginBottom: '0.75rem' }}>
        <div>
          <h3 id="historico-titulo" className="card-title" style={{ fontSize: '1.15rem' }}>
            <span aria-hidden="true">🗂️</span> {t('historico.titulo')}
          </h3>
          <p className="card-subtitle" style={{ fontSize: '0.8rem' }}>
            {t('historico.subtitulo')}
          </p>
          {totalPaginas > 1 && (
            <span
              className="historico-contador-paginas"
              style={{
                display: 'inline-block',
                marginTop: '0.25rem',
                fontSize: '0.75rem',
                color: 'var(--brand-primary, #3b82f6)',
                fontWeight: '600',
              }}
            >
              {t('historico.paginaInfo', { pagina: paginaAtual, total: totalPaginas })}
            </span>
          )}
        </div>
      </header>

      <div className="history-list" role="list">
        {viagensOrdenadas.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem 0' }}>
            {t('historico.vazio')}
          </p>
        ) : (
          viagensPaginadas.map((v, index) => (
            <article
              key={v.id || index}
              role="listitem"
              className="history-item"
            >
              <div
                className="history-item-clickable"
                role="button"
                tabIndex={0}
                onClick={() => onSelectViagem && onSelectViagem(v)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (onSelectViagem) onSelectViagem(v);
                  }
                }}
                aria-label={t('historico.carregarRoteiroAria', { origem: v.origem, destino: v.destino })}
              >
                <div className="history-item-header">
                  <span className="history-route">
                    🚗 {v.origem} ➔ {v.destino}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: '600' }}>
                    ⚡ {v.percurso?.duracao}
                  </span>
                </div>
                <div
                  className="history-details"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '0.5rem',
                    gap: '0.5rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem' }}>
                    <span>{v.clima?.icone} {v.clima?.temperatura}</span>
                    <span>•</span>
                    <span>🛣️ {v.percurso?.distancia}</span>
                  </div>
                </div>
              </div>

              {onExcluirViagem && (
                <div className="history-item-actions" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.35rem' }}>
                  <button
                    type="button"
                    className="btn-excluir-viagem"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(t('historico.confirmarExclusao'))) {
                        onExcluirViagem(v);
                      }
                    }}
                    title={t('historico.btnExcluir')}
                    aria-label={t('historico.excluirViagemAria', { origem: v.origem, destino: v.destino })}
                  >
                    <span aria-hidden="true" style={{ marginRight: '3px' }}>🗑️</span>
                    <span>{t('historico.btnExcluir')}</span>
                  </button>
                </div>
              )}
            </article>
          ))
        )}
      </div>

      {totalPaginas > 1 && (
        <nav
          className="historico-paginacao"
          aria-label={t('historico.paginacaoAria')}
        >
          <button
            type="button"
            className="btn-paginacao-nav"
            onClick={() => setPaginaAtual((prev) => Math.max(1, prev - 1))}
            disabled={paginaAtual === 1}
            aria-label={t('historico.paginaAnterior')}
            title={t('historico.paginaAnterior')}
          >
            <span aria-hidden="true">&lt;</span>
          </button>

          <div className="historico-paginacao-numeros" role="group" aria-label={t('historico.paginasAria')}>
            {obterNumerosPagina().map((item, idx) => {
              if (item === '...') {
                return (
                  <span key={`ellipsis-${idx}`} className="paginacao-ellipsis" aria-hidden="true">
                    …
                  </span>
                );
              }
              const numero = Number(item);
              const isAtivo = paginaAtual === numero;
              return (
                <button
                  key={numero}
                  type="button"
                  className={`btn-paginacao-numero ${isAtivo ? 'ativo' : ''}`}
                  onClick={() => setPaginaAtual(numero)}
                  aria-current={isAtivo ? 'page' : undefined}
                  aria-label={t('historico.irParaPagina', { n: numero })}
                >
                  {numero}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="btn-paginacao-nav"
            onClick={() => setPaginaAtual((prev) => Math.min(totalPaginas, prev + 1))}
            disabled={paginaAtual === totalPaginas}
            aria-label={t('historico.proximaPagina')}
            title={t('historico.proximaPagina')}
          >
            <span aria-hidden="true">&gt;</span>
          </button>
        </nav>
      )}
    </section>
  );
}

HistoricoViagens.propTypes = {
  viagens: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      origem: PropTypes.string,
      destino: PropTypes.string,
      criado_em: PropTypes.string,
      clima: PropTypes.object,
    })
  ),
  onSelectViagem: PropTypes.func.isRequired,
  onExcluirViagem: PropTypes.func,
  onRefresh: PropTypes.func,
  loading: PropTypes.bool,
};
