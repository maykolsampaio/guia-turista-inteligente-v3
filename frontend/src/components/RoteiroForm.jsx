import React, { useState, useEffect, useCallback } from 'react';
import { useI18n } from '../i18n/I18nContext';
import {
  detectarLocalizacaoNavegador,
  getSugestoesPorRaio,
  CATALOGO_DESTINOS_BRASIL,
  obterCoordenadasAproximadas,
} from '../services/geolocation';

const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

const COMBUSTIVEIS_IDS = [
  { id: 'gasolina', key: 'form.gasolinaComum' },
  { id: 'etanol', key: 'form.etanol' },
  { id: 'diesel', key: 'form.dieselS10' },
];

const DIAS_OPCOES = [1, 2, 3, 4, 5];

export default function RoteiroForm({
  onSubmit,
  onCancel,
  loading,
  onToast,
  valoresIniciais,
  onOrigemChange,
}) {
  const { t } = useI18n();
  const [origemCidade, setOrigemCidade] = useState(valoresIniciais?.origem_cidade || 'Piripiri');
  const [origemUf, setOrigemUf] = useState(valoresIniciais?.origem_uf || 'PI');
  const [destinoCidade, setDestinoCidade] = useState(valoresIniciais?.destino_cidade || 'Juazeiro do Norte');
  const [destinoUf, setDestinoUf] = useState(valoresIniciais?.destino_uf || 'CE');
  const [tipoVeiculo, setTipoVeiculo] = useState(valoresIniciais?.tipo_veiculo || 'combustao');
  const [preferenciaRota, setPreferenciaRota] = useState(valoresIniciais?.preferencia_rota || 'custo_beneficio');

  // Parâmetros de IA: Duração da Viagem (o estilo de viagem é refinado exclusivamente no Chatbot IA)
  const [diasEstadia, setDiasEstadia] = useState(valoresIniciais?.dias_estadia || 1);

  // Parâmetros opcionais de consumo, veículo e combustível
  const [mostrarAvancado, setMostrarAvancado] = useState(false);
  const [tipoCombustivel, setTipoCombustivel] = useState('gasolina');
  const [consumoKmL, setConsumoKmL] = useState(12);
  const [capacidadeTanque, setCapacidadeTanque] = useState(50);
  const [consumoKmKwh, setConsumoKmKwh] = useState(6.5);
  const [capacidadeBateria, setCapacidadeBateria] = useState(60);
  const [precoCustomizado, setPrecoCustomizado] = useState('');
  const [numPassageiros, setNumPassageiros] = useState(1);

  const [localizacaoDetectada, setLocalizacaoDetectada] = useState(null);
  const [sugestoesLocais, setSugestoesLocais] = useState([]);

  // Atualiza as sugestões com base na localização (destinos acima de 400km)
  const atualizarSugestoes = useCallback((coords, cidade, uf) => {
    if (coords?.latitude && coords?.longitude) {
      const lista = getSugestoesPorRaio(coords.latitude, coords.longitude, cidade, 400);
      setSugestoesLocais(lista);
    } else {
      const ref = CATALOGO_DESTINOS_BRASIL.find((d) => d.destinoUf === uf);
      if (ref) {
        const lista = getSugestoesPorRaio(ref.lat, ref.lon, cidade, 400);
        setSugestoesLocais(lista);
      } else {
        const lista = getSugestoesPorRaio(-4.2733, -41.7769, cidade, 400);
        setSugestoesLocais(lista);
      }
    }
  }, []);

  // 1. Detecção Automática da Localização do Usuário ao Carregar a Página
  useEffect(() => {
    let cancelado = false;

    async function carregarLocalizacaoInicial() {
      try {
        const loc = await detectarLocalizacaoNavegador();
        if (cancelado) return;

        setOrigemCidade(loc.cidade);
        setOrigemUf(loc.uf);
        setLocalizacaoDetectada(loc);

        // Calcula as 4 sugestões acima de 400km
        const lista = getSugestoesPorRaio(loc.latitude, loc.longitude, loc.cidade, 400);
        setSugestoesLocais(lista);

        // Define automaticamente o destino sugerido como padrão
        if (lista.length > 0) {
          setDestinoCidade(lista[0].destino);
          setDestinoUf(lista[0].destinoUf);
        }

        // Notifica o componente pai/mapa sobre a localização detectada
        onOrigemChange?.({
          lat: loc.latitude,
          lon: loc.longitude,
          cidade: loc.cidade,
          uf: loc.uf,
          zoom: 9,
        });

        if (onToast) {
          onToast(t('form.locDetectadaToast', { cidade: loc.cidade, uf: loc.uf }), 'success');
        }
      } catch {
        if (!cancelado) {
          atualizarSugestoes(null, 'Piripiri', 'PI');
          onOrigemChange?.({
            lat: -4.2733,
            lon: -41.7769,
            cidade: 'Piripiri',
            uf: 'PI',
            zoom: 9,
          });
        }
      }
    }

    carregarLocalizacaoInicial();

    return () => {
      cancelado = true;
    };
  }, [onToast, atualizarSugestoes, onOrigemChange]);

  const handleOrigemCidadeChange = (e) => {
    const novaCidade = e.target.value;
    setOrigemCidade(novaCidade);
    if (!localizacaoDetectada) {
      atualizarSugestoes(null, novaCidade, origemUf);
      const coords = obterCoordenadasAproximadas(novaCidade, origemUf);
      if (coords) {
        onOrigemChange?.({
          lat: coords.lat,
          lon: coords.lon,
          cidade: coords.cidade,
          uf: coords.uf,
          zoom: 9,
        });
      }
    }
  };

  const handleOrigemUfChange = (e) => {
    const novaUf = e.target.value;
    setOrigemUf(novaUf);
    if (!localizacaoDetectada) {
      atualizarSugestoes(null, origemCidade, novaUf);
      const coords = obterCoordenadasAproximadas(origemCidade, novaUf);
      if (coords) {
        onOrigemChange?.({
          lat: coords.lat,
          lon: coords.lon,
          cidade: coords.cidade,
          uf: coords.uf,
          zoom: 9,
        });
      }
    }
  };


  const isSubmittingFormRef = React.useRef(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (loading || isSubmittingFormRef.current) return;
    if (!origemCidade || !origemUf || !destinoCidade || !destinoUf) return;

    isSubmittingFormRef.current = true;
    setTimeout(() => {
      isSubmittingFormRef.current = false;
    }, 800);

    const limparCidade = (texto) => {
      if (!texto) return '';
      return texto
        .replace(/\s*[([{]?[-/,]\s*[A-Za-z]{2}[)\]}]?\s*$/, '')
        .replace(/\s*\([A-Za-z\s]+\)\s*$/, '')
        .trim();
    };

    const payload = {
      origem_cidade: limparCidade(origemCidade),
      origem_uf: origemUf.toUpperCase().trim(),
      destino_cidade: limparCidade(destinoCidade),
      destino_uf: destinoUf.toUpperCase().trim(),
      dias_estadia: parseInt(diasEstadia, 10) || 1,
      tipo_veiculo: tipoVeiculo,
      preferencia_rota: preferenciaRota,
      tipo_combustivel: tipoVeiculo === 'eletrico' ? 'eletricidade' : tipoCombustivel,
      consumo: tipoVeiculo === 'eletrico' ? parseFloat(consumoKmKwh) || 6.5 : parseFloat(consumoKmL) || 12,
      preco_unitario: precoCustomizado ? parseFloat(precoCustomizado) : null,
      capacidade_tanque_l: tipoVeiculo === 'combustao' ? parseFloat(capacidadeTanque) || 50 : null,
      capacidade_bateria_kwh: tipoVeiculo === 'eletrico' ? parseFloat(capacidadeBateria) || 60 : null,
      num_passageiros: parseInt(numPassageiros, 10) || 1,
    };

    onSubmit(payload);
  };

  const aplicarDestinoSugerido = (sugestao) => {
    if (loading) return;
    setDestinoCidade(sugestao.destino);
    setDestinoUf(sugestao.destinoUf);
    if (onToast) {
      onToast(t('form.destinoSelecionadoToast', { destino: sugestao.destino, tag: sugestao.tag, distancia: sugestao.distanciaAprox }), 'info');
    }
  };

  return (
    <section className="card card--planejador-unificado" aria-labelledby="form-planejador-title">
      <header className="card-header">
        <div>
          <h2 id="form-planejador-title" className="card-title">
            <span aria-hidden="true">🗺️</span> {t('form.titulo')}
          </h2>
          <p className="card-subtitle">
            {t('form.subtitulo')}
          </p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="form-grid" aria-label={t('form.planejadorAria')}>
        {/* Linha 1: Origem e Destino em Grid Coeso */}
        <div className="location-row-grid">
          {/* Origem */}
          <div className="form-group">
            <label htmlFor="origem-cidade" className="form-label">
              {t('form.origemLabel')}
              {localizacaoDetectada && (
                <span className="badge-localizacao-gps" title="Origem detectada por GPS/IP">
                  📍 GPS
                </span>
              )}
            </label>
            <input
              id="origem-cidade"
              type="text"
              required
              className="form-input"
              placeholder={t('form.origemPlaceholder')}
              value={origemCidade}
              onChange={handleOrigemCidadeChange}
              disabled={loading}
              autoComplete="address-level2"
            />
          </div>

          <div className="form-group form-group--uf">
            <label htmlFor="origem-uf" className="form-label">
              UF
            </label>
            <select
              id="origem-uf"
              className="form-select"
              value={origemUf}
              onChange={handleOrigemUfChange}
              disabled={loading}
              autoComplete="address-level1"
            >
              {UFS.map((uf) => (
                <option key={`origem-${uf}`} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Linha 2: Destino */}
        <div className="location-row-grid">
          <div className="form-group">
            <label htmlFor="destino-cidade" className="form-label">
              {t('form.destinoLabel')}
            </label>
            <input
              id="destino-cidade"
              type="text"
              required
              className="form-input"
              placeholder={t('form.destinoPlaceholder')}
              value={destinoCidade}
              onChange={(e) => setDestinoCidade(e.target.value)}
              disabled={loading}
              autoComplete="address-level2"
            />
          </div>

          <div className="form-group form-group--uf">
            <label htmlFor="destino-uf" className="form-label">
              UF
            </label>
            <select
              id="destino-uf"
              className="form-select"
              value={destinoUf}
              onChange={(e) => setDestinoUf(e.target.value)}
              disabled={loading}
              autoComplete="address-level1"
            >
              {UFS.map((uf) => (
                <option key={`destino-${uf}`} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Destinos Sugeridos Acima de 400 km */}
        <div className="destinos-sugeridos-bloco">
          <span className="form-label" id="label-destinos-sugeridos">
            {t('form.sugestoesDestinos')}
          </span>
          <div className="quick-tags-container" role="group" aria-labelledby="label-destinos-sugeridos">
            {sugestoesLocais.map((s, idx) => (
              <button
                key={idx}
                type="button"
                className={`quick-tag-btn ${destinoCidade === s.destino ? 'active' : ''}`}
                onClick={() => aplicarDestinoSugerido(s)}
                disabled={loading}
                aria-pressed={destinoCidade === s.destino}
                aria-label={`Selecionar destino ${s.destino}, ${s.destinoUf}, a cerca de ${s.distanciaAprox}`}
                title={`Destino: ${s.destino}/${s.destinoUf} • Distância estimada: ${s.distanciaAprox}`}
              >
                <span>🚗 {s.destino} ({s.destinoUf})</span>
                {s.distanciaKm && <span className="tag-badge-dist">📍 {s.distanciaAprox}</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Linha Integrada: Modo de Transporte & Veículo */}
        <div className="veiculo-seletor-container">
          <span id="label-veiculo-seletor" className="form-label">{t('form.tipoVeiculoLabel')}:</span>
          <div className="veiculo-toggle-group" role="radiogroup" aria-labelledby="label-veiculo-seletor">
            <button
              type="button"
              role="radio"
              aria-checked={tipoVeiculo === 'combustao'}
              className={`veiculo-toggle-btn ${tipoVeiculo === 'combustao' ? 'veiculo-toggle-btn--ativo' : ''}`}
              onClick={() => setTipoVeiculo('combustao')}
              disabled={loading}
              aria-label={t('form.combustaoAria')}
            >
              <span className="veiculo-icon" aria-hidden="true">⛽</span>
              <div>
                <strong>{t('mapa.tipoCombustao')}</strong>
                <small>{t('form.combustaoSub')}</small>
              </div>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={tipoVeiculo === 'eletrico'}
              className={`veiculo-toggle-btn ${tipoVeiculo === 'eletrico' ? 'veiculo-toggle-btn--ativo' : ''}`}
              onClick={() => setTipoVeiculo('eletrico')}
              disabled={loading}
              aria-label={t('form.eletricoAria')}
            >
              <span className="veiculo-icon" aria-hidden="true">⚡</span>
              <div>
                <strong>{t('mapa.tipoEletrico')}</strong>
                <small>{t('form.eletricoSub')}</small>
              </div>
            </button>
          </div>

          {/* Acordeão de Ajustes de Consumo e Preço integrado ao Tipo de Veículo */}
          <div className="config-avancada-wrapper">
            <button
              type="button"
              className="btn-toggle-avancado"
              onClick={() => setMostrarAvancado(!mostrarAvancado)}
              aria-expanded={mostrarAvancado}
              aria-controls="parametros-consumo-painel"
            >
              <span>⚙️ {mostrarAvancado ? '—' : '+'} {t('form.consumoCombustaoLabel')} / {t('form.ocupantesLabel')}</span>
              <span className="toggle-chevron" aria-hidden="true">{mostrarAvancado ? '▲' : '▼'}</span>
            </button>

            {mostrarAvancado && (
              <div id="parametros-consumo-painel" className="parametros-painel">
                {tipoVeiculo === 'combustao' ? (
                  <div className="parametros-grid">
                    <div className="form-group">
                      <label htmlFor="tipo-combustivel-sel" className="form-label">
                        {t('form.tipoCombustivelLabel')}
                      </label>
                      <select
                        id="tipo-combustivel-sel"
                        className="form-select"
                        value={tipoCombustivel}
                        onChange={(e) => setTipoCombustivel(e.target.value)}
                      >
                        {COMBUSTIVEIS_IDS.map((op) => (
                          <option key={op.id} value={op.id}>
                            {t(op.key)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="consumo-km-l" className="form-label">
                        {t('form.consumoCombustaoLabel')}
                      </label>
                      <input
                        id="consumo-km-l"
                        type="number"
                        step="0.1"
                        min="1"
                        max="50"
                        className="form-input"
                        value={consumoKmL}
                        onChange={(e) => setConsumoKmL(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="capacidade-tanque-l" className="form-label">
                        {t('form.capacidadeTanqueLabel')}
                      </label>
                      <input
                        id="capacidade-tanque-l"
                        type="number"
                        step="1"
                        min="10"
                        max="150"
                        placeholder="50"
                        className="form-input"
                        value={capacidadeTanque}
                        onChange={(e) => setCapacidadeTanque(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="preco-custom-l" className="form-label">
                        {t('form.precoCombustivelLabel')}
                      </label>
                      <input
                        id="preco-custom-l"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Ex: 5.89 (ANP)"
                        className="form-input"
                        value={precoCustomizado}
                        onChange={(e) => setPrecoCustomizado(e.target.value)}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="parametros-grid">
                    <div className="form-group">
                      <label htmlFor="consumo-km-kwh" className="form-label">
                        {t('form.consumoEletricoLabel')}
                      </label>
                      <input
                        id="consumo-km-kwh"
                        type="number"
                        step="0.1"
                        min="1"
                        max="20"
                        className="form-input"
                        value={consumoKmKwh}
                        onChange={(e) => setConsumoKmKwh(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="capacidade-bateria-kwh" className="form-label">
                        {t('form.capacidadeBateriaLabel')}
                      </label>
                      <input
                        id="capacidade-bateria-kwh"
                        type="number"
                        step="1"
                        min="10"
                        max="250"
                        placeholder="60"
                        className="form-input"
                        value={capacidadeBateria}
                        onChange={(e) => setCapacidadeBateria(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="preco-custom-kwh" className="form-label">
                        {t('form.precoEnergiaLabel')}
                      </label>
                      <input
                        id="preco-custom-kwh"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Ex: 0.90"
                        className="form-input"
                        value={precoCustomizado}
                        onChange={(e) => setPrecoCustomizado(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {/* Rateio de Despesas por Ocupante */}
                <div className="parametros-grid" style={{ marginTop: '0.85rem' }}>
                  <div className="form-group">
                    <label htmlFor="num-passageiros" className="form-label">
                      <span aria-hidden="true">👥</span> {t('form.ocupantesLabel')}
                    </label>
                    <input
                      id="num-passageiros"
                      type="number"
                      min="1"
                      max="8"
                      step="1"
                      className="form-input"
                      value={numPassageiros}
                      onChange={(e) => setNumPassageiros(Math.max(1, Math.min(8, parseInt(e.target.value, 10) || 1)))}
                      disabled={loading}
                      aria-label={t('form.ocupantesAria')}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Linha Integrada: Customização do Roteiro IA (Dias & Perfil do Viajante) */}
        <div className="ia-params-container">
          <div className="ia-dias-group">
            <span id="label-duracao-viagem" className="form-label">{t('form.diasLabel')}:</span>
            <div className="dias-toggle-group" role="radiogroup" aria-labelledby="label-duracao-viagem">
              {DIAS_OPCOES.map((d) => (
                <button
                  key={`dia-${d}`}
                  type="button"
                  role="radio"
                  aria-checked={diasEstadia === d}
                  className={`dia-toggle-btn ${diasEstadia === d ? 'active' : ''}`}
                  onClick={() => setDiasEstadia(d)}
                  disabled={loading}
                  aria-label={t('historico.dias', { n: d })}
                  title={t('historico.dias', { n: d })}
                >
                  <span>{t('historico.dias', { n: d })}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grupo de Ações Primária e Cancelamento de Requisição */}
        <div className="form-action-group" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            type="submit"
            className="btn-primary btn-primary--unificado"
            disabled={loading}
            aria-busy={loading}
            aria-live="polite"
            style={{ flex: 1, minWidth: '260px' }}
          >
            {loading ? (
              <>
                <span className="spinner" aria-hidden="true" />
                <span>{t('form.btnPlanejando')}</span>
              </>
            ) : (
              <span>{t('form.btnPlanejar')}</span>
            )}
          </button>

          {loading && onCancel && (
            <button
              type="button"
              className="btn-cancelar-requisicao"
              onClick={onCancel}
              aria-label={t('form.cancelarAria')}
              title={t('form.btnCancelar')}
            >
              <span aria-hidden="true">✕</span>
              <span>{t('form.btnCancelar')}</span>
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
