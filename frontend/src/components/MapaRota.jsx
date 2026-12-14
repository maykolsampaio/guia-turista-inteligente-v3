/**
 * MapaRota.jsx
 * ============
 * Componente interativo de visualização de rotas com Leaflet.js:
 *  - Traçado rodoviário real da rota (polyline azul OSRM)
 *  - Marcadores de origem (verde), destino (vermelho) e paradas estratégicas (laranja)
 *  - Sugestões estratégicas de onde abastecer/recarregar baseadas na autonomia real do veículo
 *  - Painel de telemetria da rota, autonomia e custos estimados integrados
 *
 * Totalmente integrado: sem formulários redundantes de entrada.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useI18n } from '../i18n/I18nContext';


// Ícones Leaflet com Vite
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl, iconUrl, shadowUrl });

/**
 * Gráfico Sparkline Topográfico SVG da elevação ao longo da rota.
 */
function PerfilAltimetricoSVG({ altitudes, altMin, altMax }) {
  const { t } = useI18n();
  if (!altitudes || altitudes.length < 2) return null;
  const width = 480;
  const height = 96;
  const padX = 16;
  const padY = 14;

  const minReal = Math.min(...altitudes);
  const maxReal = Math.max(...altitudes);
  // Garante que a escala cubra todos os pontos reais da rota
  const min = altMin != null ? Math.min(altMin, minReal) : minReal;
  const max = altMax != null ? Math.max(altMax, maxReal) : maxReal;
  const range = max > min ? max - min : 1;

  const points = altitudes.map((alt, i) => {
    const x = padX + (i / (altitudes.length - 1)) * (width - 2 * padX);
    const rawY = height - padY - ((alt - min) / range) * (height - 2 * padY);
    // Clamp rigoroso para impedir qualquer extrapolação além dos limites do gráfico
    const y = Math.max(padY, Math.min(height - padY, rawY));
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const polylineStr = points.join(' ');
  const polygonStr = `${padX},${height - padY} ${polylineStr} ${width - padX},${height - padY}`;

  return (
    <div className="altimetria-grafico-box" aria-label={t('mapa.relevoRota')}>
      <div className="altimetria-grafico-legendas">
        <span className="cota-badge cota-badge--min">{t('mapa.cotaMin', { val: Math.round(minReal) })}</span>
        <span className="cota-badge cota-badge--titulo">{t('mapa.perfilTopografico')}</span>
        <span className="cota-badge cota-badge--max">{t('mapa.cotaMax', { val: Math.round(maxReal) })}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="altimetria-svg-element"
        preserveAspectRatio="none"
        role="img"
        aria-label={`Gráfico de relevo com altitude mínima de ${Math.round(minReal)}m e máxima de ${Math.round(maxReal)}m`}
      >
        <defs>
          <linearGradient id="gradienteRelevo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <polygon points={polygonStr} fill="url(#gradienteRelevo)" />
        <polyline
          points={polylineStr}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

// Sanitização de entradas contra Cross-Site Scripting (XSS) em marcações dinâmicas
const escaparHTML = (val) => {
  if (val == null) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

/**
 * Trunca o nome da parada para exibição em chips e etiquetas sobre o mapa.
 */
const encurtarNome = (nome, maxChars = 24) => {
  if (!nome) return 'Parada';
  const limpo = String(nome).trim();
  if (limpo.length <= maxChars) return limpo;
  return limpo.substring(0, maxChars - 1) + '…';
};


/**
 * Gerador de Pin SVG Paramétrico com alto contraste e acabamento visual refinado.
 */
const gerarSvgPin = ({
  largura,
  altura,
  gradId,
  cor1,
  cor2,
  bordaCor,
  bordaWidth,
  circuloBg,
  circuloStroke,
  textoCor,
  texto,
  fontSize,
  glifoExtra,
}) => {
  const cx = largura / 2;
  const cy = cx;
  const r = cx - 2;
  const pontaY = altura - 2;
  const pathD = `M ${cx} 2 C ${cx - r * 0.55} 2 2 ${cy - r * 0.55} 2 ${cy} C 2 ${cy + r * 0.55} ${cx - r * 0.3} ${pontaY - 7} ${cx} ${pontaY} C ${cx + r * 0.3} ${pontaY - 7} ${largura - 2} ${cy + r * 0.55} ${largura - 2} ${cy} C ${largura - 2} ${cy - r * 0.55} ${cx + r * 0.55} 2 ${cx} 2 Z`;

  const circuloCy = cy - 2;
  const circuloR = r * 0.65;
  const textoY = circuloCy + fontSize * 0.36;

  return `
    <svg width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block; overflow:visible;">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${cor1}" />
          <stop offset="100%" stop-color="${cor2}" />
        </linearGradient>
        <filter id="shadow-${gradId}" x="-25%" y="-20%" width="150%" height="150%">
          <feDropShadow dx="0" dy="3.5" stdDeviation="3.5" flood-color="rgba(0,0,0,0.5)" />
        </filter>
      </defs>
      <path d="${pathD}" fill="url(#${gradId})" stroke="${bordaCor}" stroke-width="${bordaWidth}" filter="url(#shadow-${gradId})" />
      <circle cx="${cx}" cy="${circuloCy}" r="${circuloR}" fill="${circuloBg}" stroke="${circuloStroke || 'rgba(0,0,0,0.1)'}" stroke-width="1.2" />
      <text x="${cx}" y="${textoY}" text-anchor="middle" font-family="system-ui, -apple-system, BlinkMacSystemFont, sans-serif" font-size="${fontSize}" font-weight="900" fill="${textoCor}">${escaparHTML(texto)}</text>
      ${glifoExtra ? `<text x="${cx}" y="${altura - 5}" text-anchor="middle" font-size="8">${glifoExtra}</text>` : ''}
    </svg>
  `;
};

/**
 * Cria o DivIcon do Leaflet para Paradas Estratégicas conforme status e categoria.
 */
const criarIconeParada = ({ ordem, tipoVeiculo, status, nomeResumido }) => {
  const isEV = tipoVeiculo === 'eletrico';
  const gradId = `pin-p-${ordem}-${status}-${isEV ? 'ev' : 'c'}`;

  if (status === 'selecionada') {
    const W = 52;
    const H = 64;
    const svgHTML = gerarSvgPin({
      largura: W,
      altura: H,
      gradId,
      cor1: '#c2410c',
      cor2: '#ea580c',
      bordaCor: '#ffffff',
      bordaWidth: 4,
      circuloBg: '#ffffff',
      circuloStroke: '#ea580c',
      textoCor: '#7c2d12',
      texto: ordem,
      fontSize: 16.5,
    });

    const labelNome = encurtarNome(nomeResumido, 24);

    const html = `
      <div class="pino-marcador-container pino-marcador--selecionada" style="position:relative; width:${W}px; height:${H}px;">
        <div class="pino-pulso-anel" aria-hidden="true"></div>
        <div class="pino-selo-flutuante pino-selo--selecionada" aria-hidden="true">🎯</div>
        ${svgHTML}
      </div>
    `;

    return L.divIcon({
      className: 'marcador-parada-leaflet marcador-parada--selecionada',
      html,
      iconSize: [W, H],
      iconAnchor: [W / 2, H],
      popupAnchor: [0, -H],
      tooltipAnchor: [0, -H],
    });
  }


  if (status === 'visitada') {
    const W = 40;
    const H = 50;
    const svgHTML = gerarSvgPin({
      largura: W,
      altura: H,
      gradId,
      cor1: '#059669',
      cor2: '#10b981',
      bordaCor: '#ffffff',
      bordaWidth: 3,
      circuloBg: '#ecfdf5',
      circuloStroke: '#059669',
      textoCor: '#064e3b',
      texto: ordem,
      fontSize: 13,
    });

    const html = `
      <div class="pino-marcador-container pino-marcador--visitada" style="position:relative; width:${W}px; height:${H}px;">
        <div class="pino-selo-flutuante pino-selo--visitada" title="Parada Concluída">✓</div>
        ${svgHTML}
      </div>
    `;

    return L.divIcon({
      className: 'marcador-parada-leaflet marcador-parada--visitada',
      html,
      iconSize: [W, H],
      iconAnchor: [W / 2, H],
      popupAnchor: [0, -H],
      tooltipAnchor: [0, -H],
    });
  }

  // Normal
  const W = 44;
  const H = 54;
  const svgHTML = gerarSvgPin({
    largura: W,
    altura: H,
    gradId,
    cor1: '#c2410c',
    cor2: '#f97316',
    bordaCor: '#ffffff',
    bordaWidth: 3.2,
    circuloBg: '#ffffff',
    circuloStroke: '#ea580c',
    textoCor: '#7c2d12',
    texto: ordem,
    fontSize: 14,
  });

  const html = `
    <div class="pino-marcador-container pino-marcador--normal" style="position:relative; width:${W}px; height:${H}px;">
      ${svgHTML}
    </div>
  `;

  return L.divIcon({
    className: 'marcador-parada-leaflet marcador-parada--normal',
    html,
    iconSize: [W, H],
    iconAnchor: [W / 2, H],
    popupAnchor: [0, -H],
    tooltipAnchor: [0, -H],
  });
};

/**
 * Cria o DivIcon circular compacto para Origem, Destino e Localização.
 */
const criarIconeCircular = (tipo) => {
  const isOrigem = tipo === 'origem';
  const isDestino = tipo === 'destino';
  const size = 28;

  let bg = 'linear-gradient(135deg, #22c55e, #15803d)';
  let shadow = 'rgba(22, 163, 74, 0.45)';
  let conteudo = '<span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:#ffffff; box-shadow:0 0 4px rgba(255,255,255,0.85);"></span>';

  if (isDestino) {
    bg = 'linear-gradient(135deg, #ef4444, #b91c1c)';
    shadow = 'rgba(220, 38, 38, 0.45)';
    conteudo = '<span style="font-size:14px; line-height:1; display:flex; align-items:center; justify-content:center;">🏁</span>';
  } else if (!isOrigem) {
    // Localização
    bg = 'linear-gradient(135deg, #3b82f6, #1d4ed8)';
    shadow = 'rgba(37, 99, 235, 0.45)';
    conteudo = '<span style="font-size:13px; line-height:1; display:flex; align-items:center; justify-content:center;">📍</span>';
  }

  const html = `
    <div class="marcador-circulo-extremidade marcador-circulo--${tipo}" style="
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: ${bg};
      border: 2.5px solid #ffffff;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35), 0 0 10px ${shadow};
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      user-select: none;
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    ">
      ${conteudo}
    </div>
  `;

  return L.divIcon({
    className: `marcador-parada-leaflet marcador-circulo-wrapper--${tipo}`,
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2 - 4],
    tooltipAnchor: [0, -size / 2 - 4],
  });
};

const ICONE_ORIGEM = criarIconeCircular('origem');
const ICONE_DESTINO = criarIconeCircular('destino');
const ICONE_LOCALIZACAO = criarIconeCircular('localizacao');

const brl = (v) => v?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) ?? 'R$ -';

/**
 * Gera o conteúdo HTML enriquecido para o pop-up único consolidado acionado por clique.
 */
const gerarPopupParadaHTML = (p, status = 'normal', t = null) => {
  const ordem = p.ordem || p.ordem_parada || 1;
  const isEV = p.tipo === 'eletrico';
  const emoji = isEV ? '⚡' : '⛽';
  const razaoSocial = p.razao_social || p.nome || (t ? t('form.tipoCombustivelLabel') : 'Posto de Combustível');
  const distStr = p.distancia_acumulada_str || (p.km_rota ? `Km ${Math.round(p.km_rota)}` : '');
  const nivel = p.nivel_estimado_chegada_pct || p.nivel_estimado_pct || 18;
  const qtd = p.quantidade_sugerida
    ? `${p.quantidade_sugerida} ${p.unidade_energia || (isEV ? 'kWh' : 'L')}`
    : '';
  const tempoMin = p.tempo_estimado_parada_min || p.tempo_parada_min || (isEV ? 35 : 10);
  const tempo = tempoMin ? `~${tempoMin} min` : '';

  const statusLabel =
    status === 'selecionada'
      ? (t ? t('mapa.badgeSelecionada') : '🎯 Selecionada')
      : status === 'visitada'
        ? (t ? t('mapa.badgeVisitada') : '✓ Visitada')
        : (t ? t('mapa.badgeParada', { n: ordem }) : `🛑 Parada ${ordem}`);

  const nivelChegadaTxt = t ? t('mapa.nivelChegada') : 'Nível na chegada:';
  const recargaQtdTxt = isEV
    ? (t ? t('mapa.recargaSugerida') : '⚡ Recarga sugerida:')
    : (t ? t('mapa.volumeSugerido') : '⛽ Volume sugerido:');
  const tempoParadaTxt = t ? t('mapa.tempoParada') : 'Tempo de parada:';
  const conectoresTxt = t ? t('mapa.conectores') : 'Conectores:';
  const potenciaRedeTxt = t ? t('mapa.potenciaRede') : 'Potência / Rede:';
  const combustiveisTxt = t ? t('mapa.combustiveis') : 'Combustíveis:';
  const bandeiraTxt = t ? t('mapa.bandeira') : 'Bandeira:';
  const hintTxt =
    status === 'selecionada'
      ? (t ? t('mapa.paradaSelecionadaHint') : '🎯 Parada selecionada no painel')
      : (t ? t('mapa.paradaRecomendadaHint') : '🛑 Parada recomendada de abastecimento');

  return `
    <div class="tooltip-parada-box tooltip-parada-consolidado">
      <div class="tooltip-parada-linha-topo">
        <span class="tooltip-parada-tag tooltip-parada-tag--${status}">${statusLabel}</span>
        ${distStr ? `<span class="tooltip-parada-km">📍 ${escaparHTML(distStr)}</span>` : ''}
      </div>

      <div class="tooltip-parada-cabecalho">
        <strong class="tooltip-parada-razao-social">
          ${emoji} ${escaparHTML(razaoSocial)}
        </strong>
        ${p.cnpj ? `<span class="tooltip-parada-cnpj">CNPJ: ${escaparHTML(p.cnpj)}</span>` : ''}
        ${p.endereco ? `<span class="tooltip-parada-endereco">${escaparHTML(p.endereco)}</span>` : ''}
      </div>

      <div class="tooltip-parada-telemetria-grid">
        <div class="tooltip-parada-linha-info">
          <span>🔋 ${escaparHTML(nivelChegadaTxt)}</span>
          <strong>~${escaparHTML(nivel)}%</strong>
        </div>
        ${qtd ? `
        <div class="tooltip-parada-linha-info">
          <span>${escaparHTML(recargaQtdTxt)}</span>
          <strong>${escaparHTML(qtd)}</strong>
        </div>` : ''}
        ${tempo ? `
        <div class="tooltip-parada-linha-info">
          <span>⏱️ ${escaparHTML(tempoParadaTxt)}</span>
          <strong>${escaparHTML(tempo)}</strong>
        </div>` : ''}
        ${
          isEV
            ? `
            <div class="tooltip-parada-linha-info">
              <span>🔌 ${escaparHTML(conectoresTxt)}</span>
              <strong>${escaparHTML(p.tomadas || 'Tipo 2 / CCS2')}</strong>
            </div>
            <div class="tooltip-parada-linha-info">
              <span>⚡ ${escaparHTML(potenciaRedeTxt)}</span>
              <strong>${escaparHTML(p.tensao || '50 kW DC')} · ${escaparHTML(p.rede || 'Rede Aberta')}</strong>
            </div>
            `
            : `
            <div class="tooltip-parada-linha-info">
              <span>⛽ ${escaparHTML(combustiveisTxt)}</span>
              <strong>${escaparHTML(p.combustiveis?.join(', ') || 'Gasolina, Etanol, Diesel')}</strong>
            </div>
            <div class="tooltip-parada-linha-info">
              <span>🏢 ${escaparHTML(bandeiraTxt)}</span>
              <strong>${escaparHTML(p.brand || 'Bandeira Branca / Regional')}${p.nota ? ` · ⭐ ${p.nota}` : ''}</strong>
            </div>
            `
        }
      </div>

      <div class="tooltip-parada-rodape">
        <span class="tooltip-parada-hint">
          ${escaparHTML(hintTxt)}
        </span>
      </div>
    </div>
  `;
};

export default function MapaRota({
  dadosMapa,
  tipoVeiculo = 'combustao',
  preferenciaRota = 'mais_rapida',
  carregando = false,
  erro = null,
  custos = null,
  localizacaoUsuario = { lat: -4.2733, lon: -41.7769, cidade: 'Piripiri', uf: 'PI', zoom: 9 },
  onAlternarTipoVeiculo,
  onAlternarPreferenciaRota,
  abaAtiva = 'todos',
}) {
  const { t } = useI18n();
  const [passageirosRateio, setPassageirosRateio] = useState(1);
  const [copiadoRateio, setCopiadoRateio] = useState(false);
  const [paradaSelecionadaId, setParadaSelecionadaId] = useState(null);
  const [paradasVisitadasIds, setParadasVisitadasIds] = useState([]);

  const alternarParadaVisitada = useCallback((ordem) => {
    setParadasVisitadasIds((prev) =>
      prev.includes(ordem) ? prev.filter((id) => id !== ordem) : [...prev, ordem]
    );
  }, []);

  const selecionarParada = useCallback((ordem) => {
    setParadaSelecionadaId((prev) => (prev === ordem ? null : ordem));
  }, []);

  useEffect(() => {
    if (custos?.rateio?.num_passageiros) {
      setPassageirosRateio(custos.rateio.num_passageiros);
    }
  }, [custos?.rateio?.num_passageiros]);

  const alterarPassageiros = (delta) => {
    setPassageirosRateio((prev) => Math.max(1, Math.min(8, prev + delta)));
  };

  const handleCopiarRateio = async () => {
    const total = custos?.custo_total_estimado || 0;
    const n = passageirosRateio;
    const cota = total / n;
    const origemNome = dadosMapa?.origem ? dadosMapa.origem.split(',')[0].trim() : '';
    const destinoNome = dadosMapa?.destino ? dadosMapa.destino.split(',')[0].trim() : '';
    const rotaTxt = origemNome && destinoNome ? `${origemNome} ➔ ${destinoNome}` : (t('geral.nomeApp') || 'Viagem');

    const texto = `🚗 *${t('mapa.rateioTitulo')} (${rotaTxt})*\n💰 *${t('mapa.custoTotal')}:* ${brl(total)}\n👥 *${t('form.ocupantesLabel')}:* ${n}\n💳 *${t('mapa.cotaPessoa')}:* ${brl(cota)}`;
    try {
      await navigator.clipboard.writeText(texto);
      setCopiadoRateio(true);
      setTimeout(() => setCopiadoRateio(false), 3000);
    } catch {
      window.prompt(t('mapa.btnCopiarRateio'), texto);
    }
  };

  const mapRef = useRef(null);
  const mapaRef = useRef(null);
  const camadasRef = useRef([]);
  const marcadoresParadasRef = useRef({});

  // Função defensiva de recalibração de tamanho e re-enquadramento
  const recalibrarMapa = useCallback((ajustarBounds = false) => {
    if (!mapaRef.current || !mapRef.current) return;
    try {
      mapaRef.current.invalidateSize({ debounceMoveend: true });
      if (ajustarBounds && dadosMapa?.geometria?.length > 1) {
        const poly = camadasRef.current.find((c) => c instanceof L.Polyline);
        if (poly) {
          mapaRef.current.fitBounds(poly.getBounds(), { padding: [45, 45] });
        }
      }
    } catch {
      // Ignora defensivamente falha de cálculo caso o container esteja transicionando
    }
  }, [dadosMapa]);

  // 1. Inicialização do Leaflet Map (uma única vez ao montar o componente)
  useEffect(() => {
    if (!mapRef.current || mapaRef.current) return;

    const mapInstance = L.map(mapRef.current, {
      center: [-4.2733, -41.7769],
      zoom: 9,
      zoomControl: true,
      attributionControl: true,
    });
    mapaRef.current = mapInstance;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(mapInstance);

    // Múltiplos checkpoints defensivos para garantir estabilização após montagem e animações CSS
    const timers = [
      setTimeout(() => recalibrarMapa(false), 50),
      setTimeout(() => recalibrarMapa(false), 200),
      setTimeout(() => recalibrarMapa(true), 500),
    ];

    // Observa redimensionamentos do container para re-alinhar tiles do Leaflet após transições de abas
    let resizeObserver = null;
    let resizeTimeout = null;
    if (typeof ResizeObserver !== 'undefined' && mapRef.current) {
      resizeObserver = new ResizeObserver(() => {
        if (resizeTimeout) clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
          recalibrarMapa(false);
        }, 100);
      });
      resizeObserver.observe(mapRef.current);
    }

    const handleWindowResize = () => {
      if (resizeTimeout) clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        recalibrarMapa(false);
      }, 150);
    };
    window.addEventListener('resize', handleWindowResize);

    return () => {
      timers.forEach(clearTimeout);
      if (resizeTimeout) clearTimeout(resizeTimeout);
      window.removeEventListener('resize', handleWindowResize);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      mapInstance.remove();
      mapaRef.current = null;
    };
  }, [recalibrarMapa]);

  // 1.1 Recalibra tamanho e alinhamento de tiles ao alternar abas de visualização
  useEffect(() => {
    if (abaAtiva === 'mapa' || abaAtiva === 'todos') {
      const timer = setTimeout(() => {
        recalibrarMapa(true);
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [abaAtiva, recalibrarMapa]);

  // 1.2 Atualiza posicionamento e zoom quando a localização do usuário mudar (sem rota ativa)
  useEffect(() => {
    if (!mapaRef.current || dadosMapa || !localizacaoUsuario?.lat) return;

    const { lat, lon, cidade, uf, zoom } = localizacaoUsuario;

    camadasRef.current.forEach((c) => c.remove());
    camadasRef.current = [];

    mapaRef.current.setView([lat, lon], zoom || 9);

    const marker = L.marker([lat, lon], { icon: ICONE_LOCALIZACAO })
      .bindPopup(`<strong>${escaparHTML(t('mapa.suaLocalizacaoAtual'))}</strong><br>${escaparHTML(cidade || 'Piripiri')} - ${escaparHTML(uf || 'PI')}`)
      .addTo(mapaRef.current);
    camadasRef.current.push(marker);

    recalibrarMapa(false);
  }, [localizacaoUsuario, dadosMapa, recalibrarMapa, t]);

  // 2. Renderiza rota e paradas sugeridas no mapa quando dadosMapa mudar
  useEffect(() => {
    if (!mapaRef.current) return;

    // Limpa camadas anteriores
    camadasRef.current.forEach((c) => c.remove());
    camadasRef.current = [];

    if (!dadosMapa) return;

    // 2.1 Invalida tamanho prévio antes de ajustar fitBounds para cálculo geométrico exato
    recalibrarMapa(false);

    const {
      geometria,
      plano_abastecimento,
      postos,
    } = dadosMapa;

    // Polyline da Rota
    if (geometria?.length > 1) {
      const poly = L.polyline(geometria, {
        color: '#2563eb',
        weight: 6,
        opacity: 0.85,
        smoothFactor: 1.2,
      }).addTo(mapaRef.current);
      camadasRef.current.push(poly);
      mapaRef.current.fitBounds(poly.getBounds(), { padding: [45, 45] });
    }

    // Marcador de Origem (A)
    const latOrigem = dadosMapa.lat_origem || dadosMapa.geometria?.[0]?.[0];
    const lonOrigem = dadosMapa.lon_origem || dadosMapa.geometria?.[0]?.[1];
    if (latOrigem && lonOrigem) {
      const nomeOrigem = dadosMapa.origem || t('mapa.pontoPartida');
      const popupOrigemHTML = `
        <div style="font-family: inherit; min-width: 200px; padding: 2px;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
            <span style="font-weight: 800; color: #16a34a; font-size: 0.86rem;">
              ${escaparHTML(t('mapa.pontoPartidaOrigem'))}
            </span>
          </div>
          <strong style="font-size: 0.95rem; display: block; color: inherit;">
            ${escaparHTML(nomeOrigem)}
          </strong>
        </div>
      `;
      const mOrigem = L.marker([latOrigem, lonOrigem], { icon: ICONE_ORIGEM })
        .bindPopup(popupOrigemHTML, { maxWidth: 280 })
        .bindTooltip(
          `<div class="tooltip-parada-box"><span class="tooltip-parada-tag" style="background:#15803d; color:#fff;">${escaparHTML(t('mapa.legendaOrigem'))}</span><strong class="tooltip-parada-titulo">${escaparHTML(nomeOrigem)}</strong></div>`,
          { direction: 'top', offset: [0, -18], opacity: 1, className: 'parada-mapa-custom-tooltip' }
        )
        .addTo(mapaRef.current);
      mOrigem.setZIndexOffset(900);
      camadasRef.current.push(mOrigem);
    }

    // Marcador de Destino
    const latDestino = dadosMapa.lat_destino || dadosMapa.geometria?.[dadosMapa.geometria.length - 1]?.[0];
    const lonDestino = dadosMapa.lon_destino || dadosMapa.geometria?.[dadosMapa.geometria.length - 1]?.[1];
    if (latDestino && lonDestino) {
      const nomeDestino = dadosMapa.destino || t('mapa.destinoFinal');
      const popupDestinoHTML = `
        <div style="font-family: inherit; min-width: 220px; padding: 2px;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
            <span style="font-weight: 800; color: #dc2626; font-size: 0.86rem;">
              ${escaparHTML(t('mapa.destinoFinalTitulo'))}
            </span>
          </div>
          <strong style="font-size: 0.95rem; display: block; margin-bottom: 4px; color: inherit;">
            ${escaparHTML(nomeDestino)}
          </strong>
          ${dadosMapa.distancia || dadosMapa.duracao ? `
            <div style="font-size: 0.8rem; color: #64748b; margin-top: 4px;">
              ${dadosMapa.distancia ? `<span>📏 ${escaparHTML(dadosMapa.distancia)}</span>` : ''}
              ${dadosMapa.distancia && dadosMapa.duracao ? ' · ' : ''}
              ${dadosMapa.duracao ? `<span>⏱ ${escaparHTML(dadosMapa.duracao)}</span>` : ''}
            </div>
          ` : ''}
        </div>
      `;
      const mDestino = L.marker([latDestino, lonDestino], { icon: ICONE_DESTINO })
        .bindPopup(popupDestinoHTML, { maxWidth: 300 })
        .bindTooltip(
          `<div class="tooltip-parada-box"><span class="tooltip-parada-tag" style="background:#dc2626; color:#fff;">${escaparHTML(t('mapa.legendaDestino'))}</span><strong class="tooltip-parada-titulo">${escaparHTML(nomeDestino)}</strong></div>`,
          { direction: 'top', offset: [0, -18], opacity: 1, className: 'parada-mapa-custom-tooltip' }
        )
        .addTo(mapaRef.current);
      mDestino.setZIndexOffset(900);
      camadasRef.current.push(mDestino);
    }

    // Marcadores de Paradas Sugeridas por Autonomia
    const listaParadas = plano_abastecimento?.paradas?.length
      ? plano_abastecimento.paradas
      : postos || [];

    marcadoresParadasRef.current = {};

    listaParadas.forEach((p, idx) => {
      const ordem = p.ordem || p.ordem_parada || idx + 1;
      const isEV = p.tipo === 'eletrico' || tipoVeiculo === 'eletrico';
      const isSelecionada = paradaSelecionadaId === ordem;
      const isVisitada = paradasVisitadasIds.includes(ordem);

      let status = 'normal';
      if (isSelecionada) status = 'selecionada';
      else if (isVisitada) status = 'visitada';

      const icone = criarIconeParada({
        ordem,
        tipoVeiculo,
        status,
        nomeResumido: p.nome,
      });

      const emoji = isEV ? '⚡' : '⛽';
      const nivel = p.nivel_estimado_chegada_pct || p.nivel_estimado_pct || 18;
      const qtd = p.quantidade_sugerida
        ? `${p.quantidade_sugerida} ${p.unidade_energia || (isEV ? 'kWh' : 'L')}`
        : '';
      const tempoMin = p.tempo_estimado_parada_min || p.tempo_parada_min || (isEV ? 25 : 10);
      const tempo = tempoMin ? `~${tempoMin} min` : '';
      const custo =
        p.custo_estimado_parada || p.custo_parada
          ? brl(p.custo_estimado_parada || p.custo_parada)
          : '';

      const distStr = p.distancia_acumulada_str || (p.km_rota ? `Km ${Math.round(p.km_rota)}` : '');
      const linkOSM = `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}&zoom=16`;

      const statusBadge =
        status === 'selecionada'
          ? '<span style="font-size:0.72rem; font-weight:800; background:#ea580c; color:#fff; padding:1px 6px; border-radius:4px;">🎯 Selecionada</span>'
          : status === 'visitada'
            ? '<span style="font-size:0.72rem; font-weight:800; background:#10b981; color:#fff; padding:1px 6px; border-radius:4px;">✓ Visitada</span>'
            : '';

      const marker = L.marker([p.lat, p.lon], { icon: icone });

      // Pop-up consolidado exibido exclusivamente por clique no marcador
      marker.bindPopup(
        gerarPopupParadaHTML(p, status, t),
        {
          maxWidth: 340,
          minWidth: 250,
          className: 'parada-mapa-custom-popup',
          offset: [0, -10],
          autoPan: true,
          closeButton: true,
        }
      );

      marker.setZIndexOffset(isSelecionada ? 2000 : 100);

      // Clique no marcador seleciona a parada no mapa e sincroniza com o painel lateral
      marker.on('click', () => {
        selecionarParada(ordem);
      });

      marker.addTo(mapaRef.current);
      camadasRef.current.push(marker);
      marcadoresParadasRef.current[ordem] = marker;
    });

    const timerBounds = setTimeout(() => {
      recalibrarMapa(true);
    }, 150);
    return () => clearTimeout(timerBounds);
  }, [dadosMapa, recalibrarMapa, tipoVeiculo, selecionarParada]);

  // Sincronização dinâmica de ícones, zIndex e tooltips dos marcadores de paradas
  useEffect(() => {
    if (!mapaRef.current || !dadosMapa) return;

    const listaParadas = dadosMapa?.plano_abastecimento?.paradas?.length
      ? dadosMapa.plano_abastecimento.paradas
      : dadosMapa?.postos || [];

    listaParadas.forEach((p, idx) => {
      const ordem = p.ordem || p.ordem_parada || idx + 1;
      const marker = marcadoresParadasRef.current[ordem];
      if (!marker) return;

      const isSelecionada = paradaSelecionadaId === ordem;
      const isVisitada = paradasVisitadasIds.includes(ordem);

      let status = 'normal';
      if (isSelecionada) status = 'selecionada';
      else if (isVisitada) status = 'visitada';

      const novoIcone = criarIconeParada({
        ordem,
        tipoVeiculo,
        status,
        nomeResumido: p.razao_social || p.nome,
      });

      marker.setIcon(novoIcone);
      marker.setZIndexOffset(isSelecionada ? 2000 : 100);

      // Atualiza o pop-up consolidado de clique
      const popupExistente = marker.getPopup();
      if (popupExistente) {
        marker.setPopupContent(gerarPopupParadaHTML(p, status, t));
      } else {
        marker.bindPopup(
          gerarPopupParadaHTML(p, status, t),
          {
            maxWidth: 340,
            minWidth: 250,
            className: 'parada-mapa-custom-popup',
            offset: [0, -10],
            autoPan: true,
            closeButton: true,
          }
        );
      }
    });
  }, [paradaSelecionadaId, paradasVisitadasIds, dadosMapa, tipoVeiculo, t]);

  const isEletrico = tipoVeiculo === 'eletrico';
  const isPreferenciaFederal =
    preferenciaRota === 'rodovias_federais' || preferenciaRota === 'mais_economica';
  const totalParadas = dadosMapa?.plano_abastecimento?.total_paradas ?? dadosMapa?.total_postos ?? 0;
  const autonomiaVal =
    dadosMapa?.plano_abastecimento?.autonomia_veiculo_km ??
    custos?.autonomia_estimada_km ??
    dadosMapa?.custos_estimados?.autonomia_estimada_km;

  return (
    <section className="card card--mapa-integrado" aria-labelledby="mapa-integrado-title">
      <header className="card-header card-header--com-acoes">
        <div>
          <h2 id="mapa-integrado-title" className="card-title">
            <span aria-hidden="true">🗺️</span> {t('mapa.titulo')}
          </h2>
          <p className="card-subtitle">
            {t('mapa.subtitulo')}
          </p>
        </div>

        {/* Controles do Cabeçalho: Tipo de Veículo e Critério de Otimização da Rota */}
        <div className="mapa-header-acoes">
          {dadosMapa && onAlternarTipoVeiculo && (
            <div className="mapa-filtro-tipo" role="group" aria-label="Modalidade do veículo para cálculo de autonomia">
              <button
                type="button"
                className={`filtro-tipo-btn ${!isEletrico ? 'active' : ''}`}
                onClick={() => onAlternarTipoVeiculo('combustao')}
                disabled={carregando}
                aria-pressed={!isEletrico}
                aria-label="Combustão"
                title="Combustão"
              >
                ⛽ {t('mapa.tipoCombustao')}
              </button>
              <button
                type="button"
                className={`filtro-tipo-btn ${isEletrico ? 'active' : ''}`}
                onClick={() => onAlternarTipoVeiculo('eletrico')}
                disabled={carregando}
                aria-pressed={isEletrico}
                aria-label="Elétrico"
                title="Elétrico"
              >
                ⚡ {t('mapa.tipoEletrico')}
              </button>
            </div>
          )}

          {dadosMapa && (
            dadosMapa.rotas_alternativas && dadosMapa.rotas_alternativas.length > 1 && onAlternarPreferenciaRota ? (
              <div className="mapa-filtro-tipo" role="group" aria-label="Sugestões de rota disponíveis">
                {dadosMapa.rotas_alternativas.map((opcao, idx) => {
                  const isAtivo =
                    opcao.selecionada ||
                    opcao.tipo === preferenciaRota ||
                    (opcao.tipo === 'custo_beneficio' && preferenciaRota === 'mais_rapida') ||
                    (opcao.tipo === 'rodovias_federais' && preferenciaRota === 'mais_economica');
                  const rotulo = opcao.titulo || (idx === 0 ? t('mapa.sugestao01') : t('mapa.sugestao02'));
                  return (
                    <button
                      key={opcao.tipo}
                      type="button"
                      className={`filtro-tipo-btn ${isAtivo ? 'active' : ''}`}
                      onClick={() => onAlternarPreferenciaRota(opcao.tipo)}
                      disabled={carregando}
                      aria-pressed={isAtivo}
                      aria-label={`Calcular rota ${rotulo}: ${opcao.distancia}, ${opcao.duracao}`}
                      title={`${rotulo} (${opcao.distancia}, ${opcao.duracao}${opcao.ganho_elevacao_m ? `, +${Math.round(opcao.ganho_elevacao_m)}m subidas` : ''})`}
                    >
                      {idx === 0 ? '⚡ ' : '🛣️ '}{rotulo}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div
                className="mapa-rota-unica-badge"
                role="status"
                aria-label="Sugestão de rota disponível"
                title="Traçado rodoviário principal disponível"
              >
                <span aria-hidden="true">🛣️</span>
                <span>{t('mapa.rotaUnicaBadge')}</span>
              </div>
            )
          )}
        </div>


      </header>

      {/* Alerta de erro se houver */}
      {erro && (
        <div className="mapa-erro" role="alert">
          <span>⚠️ {erro}</span>
        </div>
      )}

      {/* Resumo da Rota (Métricas Principais e Altimetria) */}
      {dadosMapa && (
        <div className="mapa-resumo" aria-label="Métricas da rota e paradas">
          <div className="mapa-resumo-stat">
            <span className="mapa-resumo-icon" aria-hidden="true">📏</span>
            <span className="mapa-resumo-label">{t('mapa.resumoDistancia')}</span>
            <strong className="mapa-resumo-valor">{dadosMapa.distancia}</strong>
          </div>
          <div className="mapa-resumo-stat">
            <span className="mapa-resumo-icon" aria-hidden="true">⏱️</span>
            <span className="mapa-resumo-label">{t('mapa.resumoDuracao')}</span>
            <strong className="mapa-resumo-valor">{dadosMapa.duracao}</strong>
          </div>
          <div className="mapa-resumo-stat" title="Paradas de abastecimento calculadas conforme autonomia">
            <span className="mapa-resumo-icon" aria-hidden="true">🛑</span>
            <span className="mapa-resumo-label">{t('mapa.resumoParadas')}</span>
            <strong className="mapa-resumo-valor">
              {totalParadas === 0 ? t('mapa.resumoDireto') : t('mapa.resumoTotalParadas', { n: totalParadas })}
            </strong>
          </div>
          <div className="mapa-resumo-stat" title="Autonomia estimada para 1 tanque ou carga completa">
            <span className="mapa-resumo-icon" aria-hidden="true">🔋</span>
            <span className="mapa-resumo-label">{t('mapa.resumoAutonomia')}</span>
            <strong className="mapa-resumo-valor">
              {autonomiaVal ? `~${Math.round(autonomiaVal)} km` : t('mapa.resumoAutonomiaPlena')}
            </strong>
          </div>
          <div
            className="mapa-resumo-stat"
            title={dadosMapa.resumo_comparativo || `Opção: ${isPreferenciaFederal ? t('mapa.sugestao02') : t('mapa.sugestao01')}`}
          >
            <span className="mapa-resumo-icon" aria-hidden="true">
              {isPreferenciaFederal ? '🛣️' : '⚡'}
            </span>
            <span className="mapa-resumo-label">{t('mapa.resumoSugestaoRota')}</span>
            <strong className="mapa-resumo-valor">
              {isPreferenciaFederal ? t('mapa.sugestao02') : t('mapa.sugestao01')}
              {dadosMapa.rotas_alternativas && dadosMapa.rotas_alternativas.length > 1 ? (
                <span style={{ fontSize: '0.72rem', marginLeft: '0.35rem', color: 'var(--brand-blue)', fontWeight: 600 }}>
                  (2 opções)
                </span>
              ) : (
                <span style={{ fontSize: '0.72rem', marginLeft: '0.35rem', color: 'var(--text-muted, #64748b)', fontWeight: 500 }}>
                  (Única)
                </span>
              )}
            </strong>
          </div>
          {(dadosMapa.altimetria || custos?.altimetria) && (() => {
            const alt = dadosMapa.altimetria || custos?.altimetria;
            const emojiRelevo =
              alt.perfil_relevo === 'serra_subida'
                ? '⛰️'
                : alt.perfil_relevo === 'serra_descida'
                  ? '📉'
                  : alt.perfil_relevo === 'ondulado'
                    ? '〰️'
                    : '🛣️';
            const corImpacto =
              alt.impacto_consumo_pct > 0
                ? '#ef4444'
                : alt.impacto_consumo_pct < 0
                  ? '#10b981'
                  : 'inherit';
            const desnivelVal =
              alt.desnivel_m != null
                ? alt.desnivel_m
                : alt.desnivel_liquido_m != null
                  ? alt.desnivel_liquido_m
                  : alt.altitude_destino_m != null && alt.altitude_origem_m != null
                    ? alt.altitude_destino_m - alt.altitude_origem_m
                    : 0;
            const sinalDesnivel = desnivelVal > 0 ? '+' : '';

            // A topografia de rodovia reflete o Ganho de Elevação Acumulado (subidas totais que o veículo vence)
            const isDescida = alt.perfil_relevo === 'serra_descida' && (alt.perda_elevacao_m || 0) > 0;
            const ganhoVal = alt.ganho_elevacao_m != null && alt.ganho_elevacao_m > 0
              ? alt.ganho_elevacao_m
              : null;
            const valorExibicao = isDescida
              ? -Math.round(alt.perda_elevacao_m)
              : ganhoVal != null
                ? Math.round(ganhoVal)
                : Math.round(desnivelVal);
            const sinalExibicao = valorExibicao > 0 ? '+' : '';

            return (
              <div
                className="mapa-resumo-stat"
                title={`Ganho acumulado de subidas: +${Math.round(alt.ganho_elevacao_m || 0)}m | Perda de descidas: -${Math.round(alt.perda_elevacao_m || 0)}m | Desnível líquido: ${sinalDesnivel}${Math.round(desnivelVal)}m (${Math.round(alt.altitude_origem_m || 0)}m → ${Math.round(alt.altitude_destino_m || 0)}m) | ${alt.descricao_relevo || ''}`}
              >
                <span className="mapa-resumo-icon" aria-hidden="true">{emojiRelevo}</span>
                <span className="mapa-resumo-label">{t('mapa.resumoTopografia')}</span>
                <strong className="mapa-resumo-valor">
                  {sinalExibicao}{valorExibicao}m
                  <span style={{ fontSize: '0.72rem', marginLeft: '0.35rem', color: corImpacto, fontWeight: 600 }}>
                    ({alt.impacto_consumo_pct > 0 ? `+${alt.impacto_consumo_pct}%` : `${alt.impacto_consumo_pct}%`})
                  </span>
                </strong>
                {ganhoVal != null && Math.round(ganhoVal) !== Math.round(desnivelVal) && (
                  <span
                    className="mapa-resumo-sub"
                    style={{ fontSize: '0.68rem', color: 'var(--text-muted, #64748b)', fontWeight: 500, display: 'block', marginTop: '0.1rem' }}
                  >
                    {t('mapa.resumoDesnivel')} {sinalDesnivel}{Math.round(desnivelVal)}m
                  </span>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* Banner Comparativo de Opções de Rota (Sugestão 01 vs Sugestão 02) */}
      {dadosMapa && (dadosMapa.resumo_comparativo || (dadosMapa.rotas_alternativas && dadosMapa.rotas_alternativas.length > 1)) && (
        <div className="rota-comparativa-banner" role="region" aria-label="Sugestões de trajetos rodoviários">
          <div className="rota-comparativa-header">
            <span className="rota-comparativa-icon" aria-hidden="true">🛣️</span>
            <div className="rota-comparativa-info">
              <span className="rota-comparativa-titulo">
                {dadosMapa.rotas_alternativas && dadosMapa.rotas_alternativas.length > 1
                  ? t('mapa.trajeto2Opcoes')
                  : t('mapa.tracadoRodoviario')}
              </span>
              <p className="rota-comparativa-texto">
                {dadosMapa.resumo_comparativo ||
                  (isPreferenciaFederal
                    ? t('mapa.sugestao02Desc')
                    : t('mapa.sugestao01Desc'))}
              </p>
            </div>
          </div>

          {dadosMapa.rotas_alternativas && dadosMapa.rotas_alternativas.length > 1 && onAlternarPreferenciaRota && (
            <div className="rota-opcoes-chips" role="group" aria-label="Alternar sugestão de rota em exibição">
              {dadosMapa.rotas_alternativas.map((opcao, idx) => {
                const isAtivo =
                  opcao.selecionada ||
                  opcao.tipo === preferenciaRota ||
                  (opcao.tipo === 'custo_beneficio' && preferenciaRota === 'mais_rapida') ||
                  (opcao.tipo === 'rodovias_federais' && preferenciaRota === 'mais_economica');
                const rotulo = opcao.titulo || (idx === 0 ? t('mapa.sugestao01') : t('mapa.sugestao02'));
                return (
                  <button
                    key={opcao.tipo}
                    type="button"
                    className={`btn-opcao-rota-chip ${isAtivo ? 'btn-opcao-rota-chip--ativo' : ''}`}
                    onClick={() => onAlternarPreferenciaRota(opcao.tipo)}
                    disabled={carregando || isAtivo}
                    aria-pressed={isAtivo}
                    aria-label={`Selecionar ${rotulo}: ${opcao.distancia}, ${opcao.duracao}`}
                  >
                    <span className="rota-chip-icone" aria-hidden="true">
                      {idx === 0 ? '⚡' : '🛣️'}
                    </span>
                    <span className="rota-chip-titulo">{rotulo}</span>
                    <span className="rota-chip-metricas">
                      {opcao.distancia} · {opcao.duracao}
                      {opcao.ganho_elevacao_m != null && opcao.ganho_elevacao_m > 0 && (
                        <span style={{ marginLeft: '0.28rem', opacity: 0.9 }}>
                          · ⛰️ +{Math.round(opcao.ganho_elevacao_m)}m
                        </span>
                      )}
                    </span>
                    {opcao.detalhes_estradas && (
                      <span className="rota-chip-estradas" style={{ fontSize: '0.72rem', opacity: 0.9 }}>
                        {opcao.detalhes_estradas}
                      </span>
                    )}
                    {isAtivo && <span className="rota-chip-status" aria-hidden="true">{t('mapa.emExibicao')}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Container do Mapa Leaflet Interativo (Visibilidade Imediata no Topo) */}
      <div className="mapa-container">
        {carregando && (
          <div className="mapa-loading-overlay" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <span>{t('mapa.calculandoRota')}</span>
          </div>
        )}

        <div
          ref={mapRef}
          id="leaflet-map"
          className="mapa-leaflet"
          role="region"
          tabIndex={0}
          aria-label="Mapa rodoviário interativo da rota e paradas estratégicas"
        />

        {/* Legenda do Mapa */}
        {dadosMapa && (
          <aside className="mapa-legenda" aria-label="Legenda do mapa">
            <div className="mapa-legenda-item">
              <span className="mapa-legenda-dot mapa-legenda-dot--verde" aria-hidden="true" /> {t('mapa.legendaOrigem')}
            </div>
            <div className="mapa-legenda-item">
              <span className="mapa-legenda-dot mapa-legenda-dot--vermelho" aria-hidden="true" /> {t('mapa.legendaDestino')}
            </div>
            <div className="mapa-legenda-item">
              <span className="mapa-legenda-dot mapa-legenda-dot--azul" aria-hidden="true" /> {t('mapa.legendaRota')}
            </div>
            <div className="mapa-legenda-item">
              <span className="mapa-legenda-dot mapa-legenda-dot--laranja" aria-hidden="true" /> {t('mapa.legendaParada')}
            </div>
          </aside>
        )}
      </div>

      {/* Módulo Colapsável: Topografia & Relevo da Rota (posicionado logo após o Mapa Leaflet) */}
      {(dadosMapa?.altimetria || custos?.altimetria) && (() => {
        const alt = dadosMapa?.altimetria || custos?.altimetria;
        const perfil = alt.perfil_relevo;
        const impacto = alt.impacto_consumo_pct ?? 0;
        const classeModificadora =
          impacto > 0 || perfil === 'serra_subida'
            ? 'custos-altimetria-nota--subida'
            : impacto < 0 || perfil === 'serra_descida'
              ? 'custos-altimetria-nota--descida'
              : 'custos-altimetria-nota--plano';

        const rend =
          alt.consumo_efetivo_ajustado ??
          alt.consumo_corrigido ??
          alt.consumo_nominal;
        const rendStr = typeof rend === 'number' ? rend.toFixed(1) : rend;
        const nominalStr =
          typeof alt.consumo_nominal === 'number'
            ? alt.consumo_nominal.toFixed(1)
            : alt.consumo_nominal;
        const unidade = isEletrico ? 'km/kWh' : 'km/l';

        // Formatação concisa e sem redundância da badge de relevo
        const nomesRelevo = {
          serra_subida: t('mapa.subidaSerra'),
          serra_descida: t('mapa.descidaSerra'),
          ondulado: t('mapa.terrenoOndulado'),
          plano: t('mapa.terrenoPlano'),
        };
        const baseNome =
          nomesRelevo[perfil] ||
          (typeof alt.descricao_relevo === 'string'
            ? alt.descricao_relevo.split('(')[0].replace(/^Perfil\s+/i, '').trim().replace(/\.$/, '')
            : t('mapa.relevoRota'));
        const sinalPct = impacto > 0 ? '+' : '';
        const badgeTexto = `${baseNome} (${sinalPct}${Number(impacto).toFixed(1)}%)`;

        return (
          <details className="modulo-colapsavel">
            <summary className="modulo-colapsavel-summary">
              <div className="modulo-colapsavel-titulo-box">
                <span className="modulo-colapsavel-icon" aria-hidden="true">📈</span>
                <span className="modulo-colapsavel-titulo">{t('mapa.topografiaTitulo')}</span>
                <span className="colapsavel-badge">
                  {badgeTexto}
                </span>
              </div>
              <span className="modulo-colapsavel-toggle-label">{t('mapa.verPerfil')}</span>
            </summary>

            <div
              className={`custos-altimetria-nota ${classeModificadora} animate-fade-in`}
              role="region"
              aria-label="Impacto topográfico no consumo"
            >
              <div className="altimetria-nota-topo">
                <div className="altimetria-nota-metricas" style={{ width: '100%', justifyContent: 'space-between', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span className="altimetria-consumo-nominal">
                    {t('mapa.consumoNominalLabel')} <strong>{nominalStr} {unidade}</strong>
                  </span>
                  <span
                    className="altimetria-badge-rendimento"
                    title={`Rendimento real calibrado pela topografia: ${rendStr} ${unidade}`}
                  >
                    {t('mapa.rendimentoRealLabel')} <strong>{rendStr} {unidade}</strong>
                  </span>
                </div>
                {(alt.ganho_elevacao_m || alt.desnivel_m) && (
                  <div
                    className="altimetria-detalhes-elevacao"
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.8rem',
                      marginTop: '0.45rem',
                      fontSize: '0.78rem',
                      color: 'var(--text-muted, #64748b)',
                    }}
                  >
                    {alt.ganho_elevacao_m != null && (
                      <span>{t('mapa.subidasAcumuladas')} <strong>+{Math.round(alt.ganho_elevacao_m)}m</strong></span>
                    )}
                    {alt.perda_elevacao_m != null && (
                      <span>{t('mapa.descidasAcumuladas')} <strong>-{Math.round(alt.perda_elevacao_m)}m</strong></span>
                    )}
                    {alt.desnivel_m != null && (
                      <span>{t('mapa.desnivelLiquido')} <strong>{alt.desnivel_m > 0 ? '+' : ''}{Math.round(alt.desnivel_m)}m</strong></span>
                    )}
                  </div>
                )}
              </div>

              {alt.descricao_relevo && (
                <p className="altimetria-nota-texto" style={{ marginTop: '0.65rem', marginBottom: '0.25rem', fontSize: '0.84rem' }}>
                  {alt.descricao_relevo}
                </p>
              )}

              {/* Gráfico Sparkline de Altimetria */}
              {(alt.pontos_altimetria || dadosMapa?.altimetria?.pontos_altimetria) && (
                <div className="altimetria-nota-grafico">
                  <PerfilAltimetricoSVG
                    altitudes={alt.pontos_altimetria || dadosMapa?.altimetria?.pontos_altimetria}
                    altMin={alt.altitude_minima_m ?? dadosMapa?.altimetria?.altitude_minima_m}
                    altMax={alt.altitude_maxima_m ?? dadosMapa?.altimetria?.altitude_maxima_m}
                  />
                </div>
              )}
            </div>
          </details>
        );
      })()}

      {/* Banner de Autonomia Plena (exibido apenas quando a viagem for direta sem necessidade de paradas) */}
      {dadosMapa && totalParadas === 0 && (
        <div className="mapa-autonomia-painel" aria-label="Plano de abastecimento por autonomia">
          <div className="autonomia-banner autonomia-banner--sucesso">
            <div className="autonomia-banner-header">
              <span className="autonomia-banner-icon" aria-hidden="true">🟢</span>
              <div className="autonomia-banner-corpo">
                <h3 className="autonomia-banner-titulo">{t('mapa.autonomiaPlenaTitulo')}</h3>
                <p className="autonomia-banner-desc">
                  {dadosMapa.plano_abastecimento?.mensagem_status || t('mapa.autonomiaPlenaDesc')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Resumo Integrado de Custos da Viagem & Módulos Analíticos */}
      {custos && (
        <div className="mapa-custos-integrados" aria-label="Estimativa de custos da rota">
          <div className="custos-header-essencial">
            <div className="custos-total-destaque">
              <span className="custos-total-label">{t('mapa.custoTotalPrevisto', { tipo: isEletrico ? t('mapa.tipoEletrico') : t('mapa.tipoCombustao') })}</span>
              <strong className="custos-total-valor">{brl(custos.custo_total_estimado)}</strong>
            </div>

            <div className="custos-metricas-resumo">
              <div className="custo-chip">
                <span aria-hidden="true">{isEletrico ? '⚡' : '⛽'}</span>
                <span>{isEletrico ? t('mapa.energiaEletrica') : t('mapa.energiaCombustivel')}: <strong>{brl(custos.custo_energia)}</strong></span>
              </div>
              <div className="custo-chip">
                <span aria-hidden="true">🔋</span>
                <span>{t('mapa.autonomiaEstimada', { valor: custos.autonomia_estimada_km ? `~${Math.round(custos.autonomia_estimada_km)} km` : 'Plena' })}</span>
              </div>
            </div>
          </div>

          {/* Módulo Colapsável 1: Divisão de Custos / Rateio por Passageiro */}
          <details className="modulo-colapsavel">
            <summary className="modulo-colapsavel-summary">
              <div className="modulo-colapsavel-titulo-box">
                <span className="modulo-colapsavel-icon" aria-hidden="true">👥</span>
                <span className="modulo-colapsavel-titulo">{t('mapa.divisaoPassageirosTitulo')}</span>
                <span className="colapsavel-badge">
                  {passageirosRateio} · {brl((custos.custo_total_estimado || 0) / passageirosRateio)}
                </span>
              </div>
              <span className="modulo-colapsavel-toggle-label">▾</span>
            </summary>

            <div className="rateio-painel-box animate-fade-in" aria-label="Controle de divisão e rateio de custos">
              <div className="rateio-header">
                <div>
                  <h4 className="rateio-titulo">{t('mapa.divisaoPassageirosTitulo')}</h4>
                  <p className="rateio-subtitulo">{t('mapa.divisaoPassageirosSubtitulo')}</p>
                </div>

                <div className="rateio-contador" role="group" aria-label="Controle de ocupantes para divisão de custos">
                  <button
                    type="button"
                    className="btn-step-passageiro"
                    onClick={() => alterarPassageiros(-1)}
                    disabled={passageirosRateio <= 1}
                    aria-label={t('mapa.diminuirPassageiro')}
                  >
                    −
                  </button>
                  <span className="rateio-badge-ocupantes">
                    <strong>{passageirosRateio}</strong> {t('geral.ocupantes', { n: passageirosRateio })}
                  </span>
                  <button
                    type="button"
                    className="btn-step-passageiro"
                    onClick={() => alterarPassageiros(1)}
                    disabled={passageirosRateio >= 8}
                    aria-label={t('mapa.aumentarPassageiro')}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="rateio-resultado-row">
                <div className="rateio-cota-card">
                  <span className="rateio-cota-label">{t('mapa.cotaIndividual')}</span>
                  <strong className="rateio-cota-valor">
                    {brl((custos.custo_total_estimado || 0) / passageirosRateio)}
                  </strong>
                  <span className="rateio-cota-detalhe">
                    ({brl(custos.custo_total_estimado || 0)} ÷ {passageirosRateio})
                  </span>
                </div>

                <button
                  type="button"
                  className="btn-copiar-rateio"
                  onClick={handleCopiarRateio}
                  aria-label="Copiar texto de cobrança e rateio para compartilhar no WhatsApp ou Pix"
                >
                  <span aria-hidden="true">{copiadoRateio ? '✅' : '📋'}</span>
                  <span>{copiadoRateio ? t('geral.copiado') : t('mapa.btnCopiarRateio')}</span>
                </button>
              </div>
            </div>
          </details>
        </div>
      )}
    </section>
  );
}
