import React from 'react';
import { useI18n } from '../i18n/I18nContext';

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <p>
          <strong>{t('geral.nomeApp')}</strong> — {t('footer.descricao')}
        </p>
        <p style={{ fontSize: '0.8rem' }}>
          {t('footer.tecnologias')}
        </p>
      </div>
    </footer>
  );
}
