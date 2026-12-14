import React, { useCallback } from 'react';
import Header from './components/Header';
import RoteiroForm from './components/RoteiroForm';
import RoteiroResult from './components/RoteiroResult';
import ChatRoteiro from './components/ChatRoteiro';
import HistoricoViagens from './components/HistoricoViagens';
import Toast from './components/Toast';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import BotoesControleViagem from './components/BotoesControleViagem';
import { useI18n } from './i18n/I18nContext';

// Carregamento sob demanda (Code Splitting & Lazy Loading) para isolar a biblioteca Leaflet
const MapaRota = React.lazy(() => import('./components/MapaRota'));

function MapaLoadingFallback() {
  const { t } = useI18n();
  return (
    <article
      className="mapa-card mapa-skeleton-container"
      role="status"
      aria-live="polite"
      aria-label={t('mapa.carregandoModuloAria')}
    >
      <div className="mapa-skeleton-content">
        <span className="spinner-rota" aria-hidden="true" />
        <p className="mapa-skeleton-texto">{t('mapa.carregandoSkeleton')}</p>
      </div>
    </article>
  );
}

import { useToasts } from './hooks/useToasts';
import { useTheme } from './hooks/useTheme';
import { useNetworkStatus } from './hooks/useNetworkStatus';
import { useAuth } from './hooks/useAuth';
import { useSessionTimer } from './hooks/useSessionTimer';
import { useViagem } from './hooks/useViagem';

/**
 * Componente Raiz da Aplicação SPA - Guia do Turista Inteligente.
 * 
 * Segue Clean Code e Arquitetura React modularizada através de Custom Hooks:
 * - useToasts: Notificações reativas com auto-dismiss
 * - useTheme: Alternância dinâmica de tema Claro/Escuro
 * - useNetworkStatus: Telemetria de rede e diagnósticos em tempo real
 * - useAuth: Sessão híbrida (Visitante com TTL 2h vs Conta Google persistente)
 * - useSessionTimer: Cronômetro de sessão e limpeza graciosa no encerramento
 * - useViagem: Orquestração do planejamento com IA, rota rodoviária e paradas
 * - ErrorBoundary: Isolamento de falhas de runtime na renderização
 */
export default function App() {
  const { toasts, addToast, removeToast } = useToasts();
  const { theme, toggleTheme } = useTheme();
  const qualidadeRede = useNetworkStatus();
  const { idioma, setIdioma, t } = useI18n();

  const handleMudarIdioma = (novoIdioma) => {
    setIdioma(novoIdioma);
    const msgs = {
      'en-US': 'Language changed to English',
      'zh-CN': '语言已切换为中文普通话 (Mandarin)',
      'hi-IN': 'भाषा बदलकर हिंदी कर दी गई (Hindi)',
      'es-ES': 'Idioma cambiado a Español',
      'fr-FR': 'Langue changée en Français',
      'ar-SA': 'تم تغيير اللغة إلى العربية (Arabic)',
      'bn-BD': 'ভাষা বাংলায় পরিবর্তন করা হয়েছে (Bengali)',
      'ru-RU': 'Язык изменен на Русский (Russian)',
      'pt-BR': 'Idioma alterado para Português (Brasil)',
      'ur-PK': 'زبان اردو میں تبدیل کر دی گئی (Urdu)',
      'id-ID': 'Bahasa diubah ke Bahasa Indonesia',
    };
    addToast(msgs[novoIdioma] || 'Idioma atualizado', 'info');
  };

  const {
    usuario,
    usuarioGoogleSalvo,
    loginComGoogle,
    alternarModoVisitante,
    reativarSessaoGoogle,
    logout,
    resetarSessaoVisitante,
  } = useAuth();

  const userIdAtivo = usuario?.id || 'visitante-demo';

  const {
    apiStatus,
    roteiroAtual,
    custosCalculados,
    viagens,
    telemetria,
    setTelemetria,
    loading,
    dadosMapa,
    carregandoMapa,
    erroMapa,
    tipoVeiculoAtivo,
    preferenciaRotaAtiva,
    localizacaoUsuario,
    setLocalizacaoUsuario,
    abaAtiva,
    setAbaAtiva,
    planejarViagem,
    cancelarRequisicao,
    alternarTipoVeiculoNoMapa,
    alternarPreferenciaRotaNoMapa,
    selecionarViagem,
    atualizarRoteiro,
    atualizarHistorico,
    excluirViagem,
    limparDadosViagem,
  } = useViagem(userIdAtivo);

  const handleSessionExpired = useCallback(() => {
    addToast(
      t('telemetria.sessaoExpiradaAviso'),
      'warning'
    );
    limparDadosViagem();
    resetarSessaoVisitante();
  }, [addToast, limparDadosViagem, resetarSessaoVisitante, t]);

  const {
    sessionStartTime,
    tempoSessaoSegundos,
    tempoRestanteVisitante,
    resetSessionTimer,
  } = useSessionTimer({
    usuario,
    onSessionExpired: handleSessionExpired,
    onTelemetriaUpdate: setTelemetria,
  });

  // Handlers de Autenticação e Alternância de Modo
  const handleGoogleSuccess = async (resOuCred) => {
    try {
      const novoUser = await loginComGoogle(resOuCred);
      limparDadosViagem();
      await atualizarHistorico(novoUser.id);
      resetSessionTimer();
      addToast(t('header.sucessoGoogle', { nome: novoUser.nome }), 'success');
    } catch (err) {
      addToast(err.message || t('header.falhaGoogle'), 'error');
    }
  };

  const handleAlternarVisitante = async () => {
    try {
      limparDadosViagem();
      const novoUser = await alternarModoVisitante();
      await atualizarHistorico(novoUser.id);
      resetSessionTimer();
      addToast(t('header.modoVisitanteAtivado'), 'info');
    } catch {
      addToast(t('header.erroModoVisitante'), 'error');
    }
  };

  const handleReativarGoogle = async () => {
    try {
      limparDadosViagem();
      const googleUser = reativarSessaoGoogle();
      await atualizarHistorico(googleUser.id);
      resetSessionTimer();
      addToast(t('header.sessaoRestaurada', { nome: googleUser.nome }), 'success');
    } catch {
      addToast(t('header.erroReativarGoogle'), 'error');
    }
  };

  const handleLogout = async () => {
    try {
      limparDadosViagem();
      const novoUser = await logout();
      await atualizarHistorico(novoUser?.id);
      resetSessionTimer();
      addToast(t('header.logoutSucesso'), 'info');
    } catch {
      addToast(t('header.erroLogout'), 'error');
    }
  };

  // Handlers de Planejamento e Ações da Viagem
  const handlePlanejarViagem = useCallback(
    (formData) => {
      planejarViagem({ ...formData, idioma }, usuario, addToast);
    },
    [planejarViagem, usuario, addToast, idioma]
  );

  const handleCancelarRequisicao = useCallback(() => {
    cancelarRequisicao(addToast);
  }, [cancelarRequisicao, addToast]);

  const handleAlternarTipoVeiculoNoMapa = useCallback(
    (novoTipo) => {
      alternarTipoVeiculoNoMapa(novoTipo, addToast);
    },
    [alternarTipoVeiculoNoMapa, addToast]
  );

  const handleAlternarPreferenciaRotaNoMapa = useCallback(
    (novaPreferencia) => {
      alternarPreferenciaRotaNoMapa(novaPreferencia, addToast);
    },
    [alternarPreferenciaRotaNoMapa, addToast]
  );


  const handleExcluirViagem = useCallback(
    (viagem) => {
      excluirViagem(viagem, userIdAtivo, addToast);
    },
    [excluirViagem, userIdAtivo, addToast]
  );

  return (
    <div className="app-layout" id="inicio">
      <Header
        usuario={usuario}
        usuarioGoogleSalvo={usuarioGoogleSalvo}
        theme={theme}
        onToggleTheme={toggleTheme}
        onGoogleSuccess={handleGoogleSuccess}
        onLoginVisitante={handleAlternarVisitante}
        onReativarGoogle={handleReativarGoogle}
        onLogout={handleLogout}
        idioma={idioma}
        onMudarIdioma={handleMudarIdioma}
      />

      <main className="main-content">
        <h1 className="sr-only">{t('geral.nomeApp')} - {t('geral.subtituloApp')}</h1>

        <div className="grid-dashboard">
          {/* Coluna Principal: Formulário Unificado + Resultados Integrados */}
          <div className="main-column">
            <RoteiroForm
              onSubmit={handlePlanejarViagem}
              onCancel={handleCancelarRequisicao}
              loading={loading || carregandoMapa}
              onToast={addToast}
              onOrigemChange={setLocalizacaoUsuario}
            />

            {/* Alternador de Visualização (Abas) e Botões de Controle no Topo do Resultado */}
            {(roteiroAtual || dadosMapa) && (
              <div className="resultado-barra-topo">
                <nav className="view-tabs-container" aria-label={t('abas.navegacaoAria')}>
                  <button
                    type="button"
                    className={`view-tab-btn ${abaAtiva === 'todos' ? 'active' : ''}`}
                    onClick={() => setAbaAtiva('todos')}
                    aria-pressed={abaAtiva === 'todos'}
                  >
                    {t('abas.visaoGeral')}
                  </button>
                  <button
                    type="button"
                    className={`view-tab-btn ${abaAtiva === 'mapa' ? 'active' : ''}`}
                    onClick={() => setAbaAtiva('mapa')}
                    aria-pressed={abaAtiva === 'mapa'}
                  >
                    {t('abas.mapa')}
                  </button>
                  <button
                    type="button"
                    className={`view-tab-btn ${abaAtiva === 'guia' ? 'active' : ''}`}
                    onClick={() => setAbaAtiva('guia')}
                    aria-pressed={abaAtiva === 'guia'}
                  >
                    {t('abas.guia')}
                  </button>
                  <button
                    type="button"
                    className={`view-tab-btn ${abaAtiva === 'chat' ? 'active' : ''}`}
                    onClick={() => setAbaAtiva('chat')}
                    aria-pressed={abaAtiva === 'chat'}
                  >
                    {t('abas.chat')}
                  </button>
                </nav>

                <BotoesControleViagem
                  roteiro={roteiroAtual}
                  dadosMapa={dadosMapa}
                  onExcluirViagem={handleExcluirViagem}
                />
              </div>
            )}

            {/* Visualização de Mapa Interativo com ErrorBoundary e Suspense (Code Splitting) */}
            {(abaAtiva === 'todos' || abaAtiva === 'mapa') && (
              <ErrorBoundary title={t('geral.erroMapa')}>
                <React.Suspense fallback={<MapaLoadingFallback />}>
                  <MapaRota
                    abaAtiva={abaAtiva}
                    dadosMapa={dadosMapa}
                    tipoVeiculo={tipoVeiculoAtivo}
                    preferenciaRota={preferenciaRotaAtiva}
                    carregando={carregandoMapa}
                    erro={erroMapa}
                    custos={custosCalculados}
                    localizacaoUsuario={localizacaoUsuario}
                    onAlternarTipoVeiculo={handleAlternarTipoVeiculoNoMapa}
                    onAlternarPreferenciaRota={handleAlternarPreferenciaRotaNoMapa}
                  />
                </React.Suspense>
              </ErrorBoundary>
            )}

            {/* Visualização de Roteiro Turístico com IA com ErrorBoundary isolado */}
            {(abaAtiva === 'todos' || abaAtiva === 'guia') && (
              <ErrorBoundary title={t('geral.erroGuia')}>
                <RoteiroResult
                  key={roteiroAtual?.id || 'roteiro-padrao'}
                  roteiro={roteiroAtual}
                  onUpdateRoteiro={atualizarRoteiro}
                  onExcluirViagem={handleExcluirViagem}
                />
              </ErrorBoundary>
            )}

            {/* Chat Interativo de Roteiro Flutuante no Canto Inferior Direito (Gemini AI + n8n Multicanal) */}
            {(roteiroAtual || dadosMapa) && (
              <ErrorBoundary title={t('geral.erroChat')}>
                <ChatRoteiro
                  dadosViagem={{
                    origem: roteiroAtual?.origem || 'Origem',
                    destino: roteiroAtual?.destino || 'Destino',
                    postos: dadosMapa?.paradas || [],
                    clima: roteiroAtual?.clima_destino || {},
                  }}
                  usuario={usuario}
                  abaAtiva={abaAtiva}
                  onToast={addToast}
                />
              </ErrorBoundary>
            )}
          </div>

          {/* Coluna Lateral Semântica: Histórico de Viagens (Telemetria restrita exclusivamente ao ChatOps do Telegram) */}
          <aside className="sidebar-section" aria-label={t('historico.painelAria')}>
            <HistoricoViagens
              viagens={viagens}
              onSelectViagem={selecionarViagem}
              onExcluirViagem={handleExcluirViagem}
              loading={loading}
            />
          </aside>
        </div>
      </main>

      <Footer />
      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
