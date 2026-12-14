import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { GOOGLE_CLIENT_ID } from '../config';
import { useI18n } from '../i18n/I18nContext';

const OPCOES_IDIOMAS = [
  { value: 'en-US', label: 'Inglês', flag: '🇺🇸' },
  { value: 'zh-CN', label: 'Chinês mandarim', flag: '🇨🇳' },
  { value: 'hi-IN', label: 'Hindi', flag: '🇮🇳' },
  { value: 'es-ES', label: 'Espanhol', flag: '🇪🇸' },
  { value: 'fr-FR', label: 'Francês', flag: '🇫🇷' },
  { value: 'ar-SA', label: 'Árabe', flag: '🇸🇦' },
  { value: 'bn-BD', label: 'Bengali', flag: '🇧🇩' },
  { value: 'ru-RU', label: 'Russo', flag: '🇷🇺' },
  { value: 'pt-BR', label: 'Português', flag: '🇧🇷' },
  { value: 'ur-PK', label: 'Urdu', flag: '🇵🇰' },
  { value: 'id-ID', label: 'Indonésio', flag: '🇮🇩' },
];

export default function Header({
  usuario,
  usuarioGoogleSalvo,
  theme,
  onToggleTheme,
  onGoogleSuccess,
  onLoginVisitante,
  onReativarGoogle,
  onLogout,
  idioma: idiomaProp,
  onMudarIdioma,
}) {
  const { idioma: idiomaCtx, setIdioma: setIdiomaCtx, t } = useI18n();
  const idioma = idiomaProp || idiomaCtx || 'pt-BR';
  const [menuAberto, setMenuAberto] = useState(false);
  const [idiomaAberto, setIdiomaAberto] = useState(false);
  const dropdownRef = useRef(null);
  const idiomaDropdownRef = useRef(null);
  const googleBtnContainerRef = useRef(null);

  // Fecha o dropdown de idioma ao clicar fora ou pressionar a tecla Escape
  useEffect(() => {
    const handleClickOutsideIdioma = (event) => {
      if (idiomaDropdownRef.current && !idiomaDropdownRef.current.contains(event.target)) {
        setIdiomaAberto(false);
      }
    };
    const handleKeyDownIdioma = (event) => {
      if (event.key === 'Escape') {
        setIdiomaAberto(false);
      }
    };
    if (idiomaAberto) {
      document.addEventListener('mousedown', handleClickOutsideIdioma);
      document.addEventListener('keydown', handleKeyDownIdioma);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutsideIdioma);
      document.removeEventListener('keydown', handleKeyDownIdioma);
    };
  }, [idiomaAberto]);

  // Fecha o pop-up de usuário ao clicar fora ou pressionar a tecla Escape
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuAberto(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuAberto(false);
      }
    };
    if (menuAberto) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuAberto]);

  // Inicializa o Google Identity Services no pop-up quando o menu é aberto
  useEffect(() => {
    if (menuAberto && usuario?.e_visitante && window.google?.accounts?.id && googleBtnContainerRef.current) {
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response) => {
            if (response.credential) {
              setMenuAberto(false);
              onGoogleSuccess({ credential: response.credential });
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        googleBtnContainerRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleBtnContainerRef.current, {
          theme: theme === 'dark' ? 'outline' : 'filled_blue',
          size: 'medium',
          type: 'standard',
          shape: 'pill',
          text: 'signin_with',
          logo_alignment: 'left',
          locale: 'pt-BR',
          width: 260,
        });
      } catch (err) {
        console.warn('Google GSI Header Init:', err);
      }
    }
  }, [usuario?.e_visitante, onGoogleSuccess, theme, menuAberto]);

  const opcaoSelecionada =
    OPCOES_IDIOMAS.find((opt) => opt.value === idioma) ||
    OPCOES_IDIOMAS.find((opt) => opt.value === 'pt-BR') ||
    OPCOES_IDIOMAS[0];

  return (
    <header className="site-header">
      <nav className="nav-container" aria-label="Navegação Principal">
        <a href="#inicio" className="brand-wrapper">
          <div className="brand-flag-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6h-5.6z" />
            </svg>
          </div>
          <div>
            <span className="brand-title">{t('geral.nomeApp')}</span>
            <p className="brand-subtitle">
              {t('geral.subtituloApp')}
            </p>
          </div>
        </a>

        <div className="nav-actions">
          {/* Seletor de Idioma (i18n) em Dropdown Descendente */}
          <div
            ref={idiomaDropdownRef}
            className="seletor-idioma-wrapper"
            style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
          >
            <button
              id="select-idioma"
              type="button"
              className="select-idioma-dropdown select-idioma-btn"
              aria-haspopup="listbox"
              aria-expanded={idiomaAberto}
              aria-label={t('header.idiomaLabel')}
              onClick={() => setIdiomaAberto((prev) => !prev)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'var(--bg-surface, var(--card-bg, #fff))',
                color: 'var(--text-main, var(--text-primary, #1e293b))',
                border: '1px solid var(--border-subtle, var(--border-color, #cbd5e1))',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '0.85rem',
                fontWeight: '500',
                cursor: 'pointer',
                userSelect: 'none',
                boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0,0,0,0.05))',
              }}
            >
              <span aria-hidden="true">{opcaoSelecionada.flag}</span>
              <span>{opcaoSelecionada.label}</span>
              <span
                aria-hidden="true"
                style={{
                  fontSize: '0.65rem',
                  opacity: 0.7,
                  marginLeft: '2px',
                  display: 'inline-block',
                  transform: idiomaAberto ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.15s ease',
                }}
              >
                ▼
              </span>
            </button>

            {idiomaAberto && (
              <ul
                role="listbox"
                aria-label={t('header.idiomaLabel')}
                className="dropdown-idiomas-lista"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 4px)',
                  left: 0,
                  zIndex: 1000,
                  minWidth: '190px',
                  maxHeight: '260px',
                  overflowY: 'auto',
                  background: 'var(--bg-surface-elevated, var(--bg-surface, #ffffff))',
                  color: 'var(--text-main, #1e293b)',
                  border: '1px solid var(--border-subtle, #cbd5e1)',
                  borderRadius: '8px',
                  boxShadow: 'var(--shadow-lg, 0 10px 25px -5px rgba(0, 0, 0, 0.2))',
                  padding: '4px',
                  margin: 0,
                  listStyle: 'none',
                }}
              >
                {OPCOES_IDIOMAS.map((opt) => {
                  const isSelected = opt.value === idioma;
                  return (
                    <li key={opt.value} role="presentation" style={{ margin: 0, padding: 0 }}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onMudarIdioma?.(opt.value);
                          setIdiomaCtx?.(opt.value);
                          setIdiomaAberto(false);
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          padding: '7px 10px',
                          fontSize: '0.85rem',
                          border: 'none',
                          borderRadius: '6px',
                          background: isSelected
                            ? 'var(--accent-primary, #2563eb)'
                            : 'transparent',
                          color: isSelected
                            ? '#ffffff'
                            : 'var(--text-main, inherit)',
                          fontWeight: isSelected ? '600' : '400',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'background-color 0.12s ease',
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) {
                            e.currentTarget.style.background =
                              'var(--bg-surface-hover, rgba(0,0,0,0.06))';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) {
                            e.currentTarget.style.background = 'transparent';
                          }
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <span aria-hidden="true">{opt.flag}</span>
                          <span>{opt.label}</span>
                        </span>
                        {isSelected && (
                          <span
                            aria-hidden="true"
                            style={{ fontSize: '0.8rem', fontWeight: 'bold' }}
                          >
                            ✓
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Botão de Alternância de Tema Claro / Escuro */}
          <button
            type="button"
            className="btn-theme-toggle"
            onClick={onToggleTheme}
            title={theme === 'dark' ? t('header.alternarTemaClaro') : t('header.alternarTemaEscuro')}
            aria-label={theme === 'dark' ? t('header.alternarTemaClaro') : t('header.alternarTemaEscuro')}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          {/* Perfil & Menu Pop-up Unificado com Alternância de Modo */}
          <div className="user-profile-wrapper" ref={dropdownRef} style={{ position: 'relative' }}>
            <button
              id="btn-menu-usuario"
              type="button"
              className={`user-profile-badge user-profile-btn ${usuario?.e_visitante ? 'badge-visitante-ativo' : 'badge-google-ativo'}`}
              onClick={() => setMenuAberto((prev) => !prev)}
              aria-expanded={menuAberto}
              aria-haspopup="dialog"
              aria-controls="menu-usuario-dropdown"
              aria-label={
                usuario?.e_visitante
                  ? `${t('header.visitante')}`
                  : `Perfil de ${usuario?.nome || 'Google User'}`
              }
            >
              {usuario?.e_visitante ? (
                <>
                  <span className="user-avatar-icon" aria-hidden="true">👤</span>
                  <span className="user-name">{t('header.visitante')}</span>
                  <span className="user-caret" aria-hidden="true">{menuAberto ? '▲' : '▼'}</span>
                </>
              ) : (
                <>
                  <img
                    src={
                      usuario?.foto ||
                      'https://ui-avatars.com/api/?name=Google+User&background=4285F4&color=fff'
                    }
                    alt=""
                    className="user-avatar"
                  />
                  <span className="user-name">{usuario?.nome?.split(' ')[0] || 'Usuário'}</span>
                  <span className="user-caret" aria-hidden="true">{menuAberto ? '▲' : '▼'}</span>
                </>
              )}
            </button>

            {/* Pop-up com Alternância de Modo Visitante e Conectar ao Usuário via Google */}
            {menuAberto && (
              <section
                id="menu-usuario-dropdown"
                className="user-dropdown-menu"
                role="dialog"
                aria-labelledby="btn-menu-usuario"
                aria-label="Gerenciamento de Conta e Alternância de Modo"
              >
                {/* 1. Identidade do Usuário Ativo */}
                <header className="user-dropdown-header">
                  {usuario?.e_visitante ? (
                    <div className="user-identity-card">
                      <div className="user-avatar-circle visitor-avatar" aria-hidden="true">
                        👤
                      </div>
                      <div className="user-identity-text">
                        <strong className="user-title">{t('header.visitante')}</strong>
                        <span className="user-email-text">{t('telemetria.tempoRestante')} (2h)</span>
                        <span className="badge-visitante-pill">⏳ {t('geral.aviso')}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="user-identity-card">
                      <img
                        src={
                          usuario?.foto ||
                          'https://ui-avatars.com/api/?name=Google+User&background=4285F4&color=fff'
                        }
                        alt=""
                        className="user-avatar-circle google-avatar"
                      />
                      <div className="user-identity-text">
                        <strong className="user-title">{usuario?.nome}</strong>
                        <span className="user-email-text">{usuario?.email}</span>
                        <span className="badge-google-verified">🔒 Google</span>
                      </div>
                    </div>
                  )}
                </header>

                <div className="dropdown-divider" />

                {/* 2. Alternância de Modo de Uso */}
                <div className="dropdown-section">
                  <span className="dropdown-section-label">{t('header.visitante')}</span>

                  {/* Bloco Modo Visitante */}
                  {usuario?.e_visitante ? (
                    <div className="mode-option mode-option--current" aria-current="true">
                      <div className="mode-option-left">
                        <span className="mode-icon" aria-hidden="true">👤</span>
                        <div>
                          <div className="mode-name">{t('header.visitante')}</div>
                          <div className="mode-desc">{t('geral.online')}</div>
                        </div>
                      </div>
                      <span className="mode-check-badge">✓</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="mode-option mode-option--clickable"
                      onClick={() => {
                        setMenuAberto(false);
                        onLoginVisitante();
                      }}
                      title={t('header.visitante')}
                    >
                      <div className="mode-option-left">
                        <span className="mode-icon" aria-hidden="true">👤</span>
                        <div>
                          <div className="mode-name">{t('header.visitante')}</div>
                          <div className="mode-desc">{t('geral.aviso')}</div>
                        </div>
                      </div>
                      <span className="mode-arrow" aria-hidden="true">→</span>
                    </button>
                  )}

                  {/* Bloco Conectar via Google (exibido apenas quando em Modo Visitante) */}
                  {usuario?.e_visitante && (
                    <div className="google-connect-block">
                      {usuarioGoogleSalvo ? (
                        <button
                          type="button"
                          className="mode-option mode-option--clickable mode-option--resume"
                          onClick={() => {
                            setMenuAberto(false);
                            onReativarGoogle();
                          }}
                          title={`Conectar como ${usuarioGoogleSalvo.nome}`}
                        >
                          <div className="mode-option-left">
                            <img
                              src={
                                usuarioGoogleSalvo.foto ||
                                'https://ui-avatars.com/api/?name=Google+User&background=4285F4&color=fff'
                              }
                              alt=""
                              className="resume-avatar"
                            />
                            <div>
                              <div className="mode-name">
                                {usuarioGoogleSalvo.nome.split(' ')[0]}
                              </div>
                              <div className="mode-desc">{usuarioGoogleSalvo.email}</div>
                            </div>
                          </div>
                          <span className="mode-arrow" aria-hidden="true">→</span>
                        </button>
                      ) : (
                        <div className="google-gsi-wrapper">
                          <div ref={googleBtnContainerRef} style={{ width: '100%', minHeight: '38px', display: 'flex', justifyContent: 'center' }} />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 3. Ações Adicionais de Conta */}
                {!usuario?.e_visitante && (
                  <>
                    <div className="dropdown-divider" />
                    <button
                      type="button"
                      className="dropdown-item item-danger"
                      onClick={() => {
                        setMenuAberto(false);
                        onLogout();
                      }}
                    >
                      <span aria-hidden="true">🚪</span>
                      <span>{t('header.sair')}</span>
                    </button>
                  </>
                )}
              </section>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

Header.propTypes = {
  usuario: PropTypes.shape({
    id: PropTypes.string,
    nome: PropTypes.string,
    email: PropTypes.string,
    picture: PropTypes.string,
    tipo: PropTypes.string,
  }),
  usuarioGoogleSalvo: PropTypes.object,
  theme: PropTypes.oneOf(['light', 'dark']).isRequired,
  onToggleTheme: PropTypes.func.isRequired,
  onGoogleSuccess: PropTypes.func.isRequired,
  onLoginVisitante: PropTypes.func.isRequired,
  onReativarGoogle: PropTypes.func.isRequired,
  onLogout: PropTypes.func.isRequired,
};
