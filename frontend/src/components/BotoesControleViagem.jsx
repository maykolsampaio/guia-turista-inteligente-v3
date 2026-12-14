import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { exportarGPXAPI } from '../services/api';
import { useI18n } from '../i18n/I18nContext';

/**
 * Barra unificada de botões de controle de ação da viagem (Maps, WhatsApp, GPX, Imprimir, Excluir).
 * Posicionada no topo do resultado, logo após as abas de navegação.
 */
export default function BotoesControleViagem({
  roteiro,
  dadosMapa,
  onExcluirViagem,
}) {
  const { t } = useI18n();
  const [exportandoGPX, setExportandoGPX] = useState(false);

  const origem = roteiro?.origem || dadosMapa?.origem;
  const destino = roteiro?.destino || dadosMapa?.destino;
  const distancia = roteiro?.percurso?.distancia || dadosMapa?.distancia || '';
  const duracao = roteiro?.percurso?.duracao || dadosMapa?.duracao || '';
  const clima = roteiro?.clima;
  const geometria = roteiro?.percurso?.geometria || dadosMapa?.geometria || [];
  const viagemId = roteiro?.id || dadosMapa?.id;

  if (!origem || !destino) return null;

  const urlGoogleMaps = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origem)}&destination=${encodeURIComponent(destino)}`;

  const textoClima = clima?.temperatura
    ? `\n🌤️ *Clima*: ${clima.temperatura} (${clima.condicao || ''})`
    : '';
  const textoParaCompartilhar = t('botoesControle.msgCompartilharRoteiro', {
    origem,
    destino,
    distancia: distancia || 'N/D',
    duracao: duracao || 'N/D',
    clima: textoClima,
  });
  const urlWhatsapp = `https://api.whatsapp.com/send?text=${encodeURIComponent(textoParaCompartilhar)}`;

  const handleExportarGPX = async () => {
    if (exportandoGPX) return;
    setExportandoGPX(true);
    try {
      const distNum =
        typeof distancia === 'string'
          ? parseFloat(distancia.replace(' km', '').replace(',', '.'))
          : typeof distancia === 'number'
            ? distancia
            : null;

      await exportarGPXAPI({
        origem,
        destino,
        geometria,
        distancia_km: distNum,
      });
    } catch (err) {
      alert(t('botoesControle.falhaExportarGpx', { msg: err.message }));
    } finally {
      setExportandoGPX(false);
    }
  };

  const handleConfirmarExclusao = () => {
    if (window.confirm(t('historico.confirmarExclusao'))) {
      onExcluirViagem?.(roteiro || dadosMapa);
    }
  };

  return (
    <div
      className="hero-action-buttons resultado-acoes-topo"
      role="toolbar"
      aria-label={t('botoesControle.toolbarAria')}
    >
      <a
        href={urlGoogleMaps}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-action-pill"
        title="Google Maps"
        aria-label={t('botoesControle.abrirMapsAria')}
      >
        <span aria-hidden="true">🗺️</span> Maps
        <span className="sr-only"> (Google Maps)</span>
      </a>

      <a
        href={urlWhatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-action-pill btn-whatsapp"
        title="WhatsApp"
        aria-label={t('botoesControle.compartilharWhatsAria')}
      >
        <span aria-hidden="true">💬</span> WhatsApp
        <span className="sr-only"> (WhatsApp)</span>
      </a>

      {geometria && geometria.length > 0 && (
        <button
          type="button"
          className="btn-action-pill btn-gpx"
          onClick={handleExportarGPX}
          disabled={exportandoGPX}
          title={t('botoesControle.exportarGpx')}
          aria-label={t('botoesControle.exportarGpx')}
        >
          <span aria-hidden="true">📥</span> {exportandoGPX ? t('geral.carregando') : t('botoesControle.exportarGpx')}
        </button>
      )}

      <button
        type="button"
        className="btn-action-pill btn-print"
        onClick={() => window.print()}
        title="Print / PDF"
        aria-label={t('botoesControle.imprimirAria')}
      >
        <span aria-hidden="true">🖨️</span> {t('botoesControle.imprimirBtn')}
      </button>

      {onExcluirViagem && (
        <button
          type="button"
          onClick={handleConfirmarExclusao}
          className="btn-action-pill btn-danger-pill"
          title={t('botoesControle.excluir')}
          aria-label={t('botoesControle.excluirAria', { origem, destino })}
        >
          <span aria-hidden="true">🗑️</span> {t('botoesControle.excluir')}
        </button>
      )}
    </div>
  );
}

BotoesControleViagem.propTypes = {
  roteiro: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    origem: PropTypes.string,
    destino: PropTypes.string,
    percurso: PropTypes.object,
    clima: PropTypes.object,
  }),
  dadosMapa: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    origem: PropTypes.string,
    destino: PropTypes.string,
    distancia: PropTypes.string,
    duracao: PropTypes.string,
    geometria: PropTypes.array,
  }),
  onExcluirViagem: PropTypes.func,
};
