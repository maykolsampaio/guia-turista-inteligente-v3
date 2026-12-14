import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { simularFalhaDLQ } from '../services/api';
import { useI18n } from '../i18n/I18nContext';

export function formatarDuracao(segundos) {
  if (!segundos || segundos < 0) return '0s';
  const min = Math.floor(segundos / 60);
  const seg = Math.floor(segundos % 60);
  if (min > 0) {
    return `${min}m ${seg.toString().padStart(2, '0')}s`;
  }
  return `${seg}s`;
}

export function formatarDataHoraInicio(timestamp) {
  if (!timestamp) return 'Agora';
  const date = new Date(timestamp > 1000000000000 ? timestamp : timestamp * 1000);
  if (isNaN(date.getTime())) return 'Agora';

  const dia = String(date.getDate()).padStart(2, '0');
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const ano = String(date.getFullYear()).slice(-2);
  const horas = String(date.getHours()).padStart(2, '0');
  const minutos = String(date.getMinutes()).padStart(2, '0');
  const segundos = String(date.getSeconds()).padStart(2, '0');

  return `${dia}/${mes}/${ano} ${horas}:${minutos}:${segundos}`;
}

export default function TelemetriaCard({ telemetria, apiStatus, usuario, sessaoInfo, totalViagens, onToast }) {
  const { t } = useI18n();
  const [testandoDLQ, setTestandoDLQ] = useState(false);

  const SUPER_ADMIN = 'admin@example.com';
  const isAdm =
    Boolean(usuario) &&
    !usuario?.e_visitante &&
    (usuario?.is_admin === true || usuario?.email?.toLowerCase().trim() === SUPER_ADMIN);

  const handleTestarDLQ = async () => {
    setTestandoDLQ(true);
    try {
      const res = await simularFalhaDLQ('OSRM-Router-Simulado');
      onToast?.(
        `Alerta DLQ enviado para o n8n! Notificação disparada no Telegram de suporte (Rastreio: ${res.codigo_rastreio.slice(0, 8)}).`,
        'success'
      );
    } catch (err) {
      onToast?.(err.message || 'Falha ao acionar simulação da DLQ.', 'error');
    } finally {
      setTestandoDLQ(false);
    }
  };
  const ultima = telemetria?.ultima_requisicao;
  const gargalos = telemetria?.gargalos_detectados || [];
  const diagGargalo = telemetria?.diagnostico_gargalo || ultima?.diagnostico_gargalo;
  const rede = sessaoInfo?.rede || { tipo: '4G', rtt_ms: 45, status_rede: 'Excelente' };

  // Diagnóstico preciso: diferencia latência de internet/APIs externas de sobrecarga do servidor
  const isGargaloServidor =
    !apiStatus?.online ||
    diagGargalo?.origem === 'servidor' ||
    gargalos.some(
      (g) =>
        g.toLowerCase().includes('gargalo no servidor') &&
        !g.toLowerCase().includes('saudável') &&
        !g.toLowerCase().includes('sem gargalo')
    );

  const tituloAlerta =
    !apiStatus?.online
      ? 'Servidor Desconectado'
      : diagGargalo?.titulo ||
        (isGargaloServidor
          ? 'Aviso de Gargalo no Servidor'
          : 'Aviso de Latência em APIs Externas (Rede)');

  const classeBoxAlerta =
    !apiStatus?.online || isGargaloServidor
      ? 'telemetria-gargalo-box gargalo-alerta'
      : 'telemetria-gargalo-box gargalo-alerta gargalo-alerta--externo';

  // Status visual da conexão
  const getBadgeRedeClass = (status) => {
    if (status === 'Excelente' || status === 'Estável') return 'badge-rede--verde';
    if (status === 'Moderada') return 'badge-rede--amarelo';
    return 'badge-rede--vermelho';
  };

  return (
    <section className="card card-telemetria" aria-labelledby="telemetria-titulo">
      <header
        className="card-header telemetria-header"
        style={{
          marginBottom: '0.75rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <h3
          id="telemetria-titulo"
          className="card-title telemetria-titulo"
          style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}
        >
          <span aria-hidden="true">📊</span>
          <span>{t('telemetria.titulo')}</span>
        </h3>
        {isAdm && (
          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: '999px',
              backgroundColor: 'rgba(37, 99, 235, 0.1)',
              color: '#2563eb',
              border: '1px solid rgba(37, 99, 235, 0.25)',
            }}
          >
            🛡️ Admin
          </span>
        )}
      </header>

      {/* 1. Diagnóstico de Gargalos e Latência (exibido apenas se houver alertas ou queda de conexão) */}
      {(gargalos.length > 0 || !apiStatus?.online) && (
        <div
          className={classeBoxAlerta}
          role="status"
          aria-live="polite"
        >
          {gargalos.length > 0 ? (
            <div>
              <div className="telemetria-alerta-titulo">
                <span aria-hidden="true">⚠️</span>
                <span>{tituloAlerta}</span>
              </div>
              <ul className="telemetria-alerta-lista">
                {gargalos.map((g, idx) => (
                  <li key={idx}>{g}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="telemetria-alerta-offline">
              <span aria-hidden="true">🔴</span>
              <span><strong>Servidor Desconectado:</strong> Verifique se o FastAPI está ativo (porta 8001/8000)</span>
            </div>
          )}
        </div>
      )}

      {/* 2. Tempo Total da Última Requisição de Geração de Viagem (exibida apenas para o usuário ativo) */}
      {ultima && (!ultima.user_id || ultima.user_id === usuario?.id) && (
        <article className="telemetria-secao-bloco">
          <header className="telemetria-subtitulo">
            <span aria-hidden="true">⚡</span>
            <h4>Última Viagem ({ultima.rota})</h4>
          </header>
          <div className="telemetry-grid telemetry-grid--compact">
            <div className="telemetry-stat">
              <div className="telemetry-label">Tempo Total</div>
              <div className={`telemetry-val ${ultima.tempo_total_ms > 2000 ? 'telemetry-val--alerta' : 'telemetry-val--destaque'}`}>
                {ultima.tempo_total_ms} ms
              </div>
            </div>
            <div className="telemetry-stat">
              <div className="telemetry-label">Geocoding</div>
              <div className="telemetry-val">
                {ultima.etapas_ms?.geocodificacao_ms ? `${Math.round(ultima.etapas_ms.geocodificacao_ms)} ms` : '—'}
              </div>
            </div>
            <div className="telemetry-stat">
              <div className="telemetry-label">APIs + IA Gemini</div>
              <div className="telemetry-val">
                {ultima.etapas_ms?.servicos_concorrentes_ms ? `${Math.round(ultima.etapas_ms.servicos_concorrentes_ms)} ms` : '—'}
              </div>
            </div>
            <div className="telemetry-stat">
              <div className="telemetry-label">Servidor Local</div>
              <div className="telemetry-val telemetry-val--sucesso" title="Tempo de processamento interno do servidor (sem rede externa)">
                {ultima.etapas_ms?.servidor_processamento_ms != null
                  ? `${Math.round(ultima.etapas_ms.servidor_processamento_ms)} ms`
                  : telemetria.tempo_medio_geracao_ms
                    ? `${telemetria.tempo_medio_geracao_ms} ms`
                    : '—'}
              </div>
            </div>
          </div>

          {/* Detalhamento Granular por API Externa */}
          {ultima.etapas_ms && (ultima.etapas_ms.ia_gemini_ms || ultima.etapas_ms.roteamento_ms) && (
            <div className="telemetria-breakdown-apis">
              <span className="telemetria-breakdown-rotulo">Detalhamento por API:</span>
              {ultima.etapas_ms.ia_gemini_ms != null && (
                <span>🤖 Gemini: <strong>{Math.round(ultima.etapas_ms.ia_gemini_ms)}ms</strong></span>
              )}
              {ultima.etapas_ms.roteamento_ms != null && (
                <span>🛣️ OSRM: <strong>{Math.round(ultima.etapas_ms.roteamento_ms)}ms</strong></span>
              )}
              {ultima.etapas_ms.clima_ms != null && (
                <span>🌤️ Clima: <strong>{Math.round(ultima.etapas_ms.clima_ms)}ms</strong></span>
              )}
            </div>
          )}
        </article>
      )}

      {/* 3. Dados de Sessão do Usuário Logado e Qualidade da Conexão */}
      <article className="telemetria-secao-bloco">
        <header className="telemetria-subtitulo">
          <span aria-hidden="true">👤</span>
          <h4>Sessão do Usuário & Conexão</h4>
        </header>

        <dl className="telemetria-sessao-detalhes">
          <div className="telemetria-linha">
            <dt className="telemetria-chave">Usuário Ativo:</dt>
            <dd className="telemetria-valor">
              <strong>{usuario?.nome || 'Visitante'}</strong>{' '}
              <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                ({usuario?.e_visitante ? 'Visitante Demo' : 'Google Conectado'})
              </span>
            </dd>
          </div>

          <div className="telemetria-linha">
            <dt className="telemetria-chave">Início da Sessão:</dt>
            <dd
              className="telemetria-valor"
              title={`Início da sessão: ${formatarDataHoraInicio(sessaoInfo?.tempoInicio)}`}
            >
              {formatarDataHoraInicio(sessaoInfo?.tempoInicio)}
            </dd>
          </div>

          <div className="telemetria-linha">
            <dt className="telemetria-chave">Tempo Total da Sessão:</dt>
            <dd className="telemetria-valor telemetria-valor--destaque" style={{ fontWeight: 600 }}>
              ⏱️ {formatarDuracao(sessaoInfo?.tempoTotalSegundos)}
            </dd>
          </div>

          <div className="telemetria-linha">
            <dt className="telemetria-chave">Persistência dos Dados:</dt>
            <dd
              className={`telemetria-valor ${usuario?.e_visitante ? 'telemetria-valor--alerta' : 'telemetria-valor--sucesso'}`}
              style={{
                fontSize: '0.78rem',
                fontWeight: 600,
              }}
              title={
                usuario?.e_visitante
                  ? 'Volátil (ao fechar aba/navegador ou expira em 2h)'
                  : 'Permanente (Sincronizado na Conta Google)'
              }
            >
              {usuario?.e_visitante ? '⏳ Volátil (Sessão 2h)' : '💾 Permanente (Conta Google)'}
            </dd>
          </div>

          {usuario?.e_visitante && sessaoInfo?.tempoRestanteSegundos !== undefined && (
            <div className="telemetria-linha">
              <dt className="telemetria-chave">Expira em:</dt>
              <dd className="telemetria-valor telemetria-valor--expiracao" style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>
                ⌛ {formatarDuracao(sessaoInfo.tempoRestanteSegundos)} restantes
              </dd>
            </div>
          )}

          {!usuario?.e_visitante && (
            <div className="telemetria-linha">
              <dt className="telemetria-chave">Meus Roteiros:</dt>
              <dd className="telemetria-valor telemetria-valor--destaque" style={{ fontWeight: 600 }}>
                📁 {totalViagens !== undefined ? totalViagens : (telemetria?.total_roteiros_usuario ?? 0)}
              </dd>
            </div>
          )}

          <div className="telemetria-linha">
            <dt className="telemetria-chave">{t('telemetria.qualidadeRede')}:</dt>
            <dd className={`badge-rede ${getBadgeRedeClass(rede.status_rede)}`}>
              📶 {rede.tipo} • RTT: {rede.rtt_ms}ms ({rede.status_rede})
            </dd>
          </div>
        </dl>
      </article>

      {/* 4. Métricas de Infraestrutura e DLQ: Exclusivo para Super Admin (admin@example.com) e Suporte */}
      {isAdm ? (
        <>
          <div className="telemetry-grid telemetry-grid--footer">
            <div className="telemetry-stat">
              <div className="telemetry-label">{t('telemetria.latenciaApi')}</div>
              <div className={`telemetry-val ${apiStatus?.online ? 'telemetry-val--sucesso' : 'telemetry-val--erro'}`}>
                {apiStatus?.online ? '🟢 ONLINE' : '🔴 OFFLINE'}
              </div>
            </div>

            <div className="telemetry-stat">
              <div className="telemetry-label">Uptime Backend</div>
              <div className="telemetry-val">
                {telemetria?.uptime_segundos ? `${telemetria.uptime_segundos}s` : apiStatus?.online ? 'Ativo' : 'Offline'}
              </div>
            </div>

            <div className="telemetry-stat">
              <div
                className="telemetry-label"
                title="Total global de roteiros persistidos por usuários logados no sistema"
              >
                Roteiros Totais
              </div>
              <div
                className="telemetry-val"
                title={`Total global de roteiros persistidos por usuários logados no sistema: ${telemetria?.total_roteiros_sistema ?? telemetria?.total_roteiros_gerados ?? 0}`}
              >
                {telemetria?.total_roteiros_sistema ?? telemetria?.total_roteiros_gerados ?? 0}
              </div>
            </div>
          </div>

          {telemetria?.provedores && (
            <div style={{ marginTop: '0.65rem', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              <span>Provedores Concorrentes: </span>
              <strong style={{ color: 'var(--text-main)' }}>{telemetria.provedores.join(', ')}</strong>
            </div>
          )}

          {/* Monitoramento de Resiliência: Dead Letter Queue (DLQ) com n8n e Telegram */}
          <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px dashed var(--border-color, #e2e8f0)' }}>
            <button
              type="button"
              className="btn-dlq-teste"
              onClick={handleTestarDLQ}
              disabled={testandoDLQ}
              title="Dispara telemetria de erro para o n8n notificar o Telegram do suporte"
              aria-label="Simular Incidente e testar Dead Letter Queue com alerta no Telegram"
              style={{
                width: '100%',
                padding: '6px 10px',
                fontSize: '0.75rem',
                fontWeight: '600',
                borderRadius: '6px',
                border: '1px solid #f87171',
                background: 'rgba(239, 68, 68, 0.08)',
                color: '#dc2626',
                cursor: testandoDLQ ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <span aria-hidden="true">🔔</span>
              <span>{testandoDLQ ? 'Despachando para DLQ...' : 'Simular Alerta DLQ (Telegram)'}</span>
            </button>
          </div>
        </>
      ) : (
        /* Status discreto para o visitante e turista comum sem detalhes internos */
        <div
          style={{
            marginTop: '0.75rem',
            padding: '6px 10px',
            fontSize: '0.74rem',
            color: 'var(--text-muted, #64748b)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            borderTop: '1px solid var(--border-color, #f1f5f9)',
          }}
        >
          <span style={{ color: '#16a34a' }}>●</span>
          <span>Roteamento e previsão climática conectados</span>
        </div>
      )}
    </section>
  );
}

TelemetriaCard.propTypes = {
  telemetria: PropTypes.shape({
    total_requisicoes: PropTypes.number,
    tempo_medio_ms: PropTypes.number,
    taxa_sucesso_pct: PropTypes.number,
    total_roteiros_sistema: PropTypes.number,
    total_roteiros_gerados: PropTypes.number,
    gargalos_detectados: PropTypes.array,
    ultima_requisicao: PropTypes.object,
    provedores: PropTypes.arrayOf(PropTypes.string),
  }),
  apiStatus: PropTypes.shape({
    online: PropTypes.bool,
    url: PropTypes.string,
  }),
  usuario: PropTypes.object,
  sessaoInfo: PropTypes.shape({
    tempoInicio: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    tempoTotalSegundos: PropTypes.number,
    tempoRestanteSegundos: PropTypes.number,
    rede: PropTypes.object,
  }),
  totalViagens: PropTypes.number,
};
