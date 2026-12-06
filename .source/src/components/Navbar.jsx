import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, AnimatePresence } from 'framer-motion';
import { ChevronDown, Globe, Moon, Sun, Sparkles, ShoppingBag, PlayCircle, Menu, X, Users, UserPlus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { getAuthItem } from '../utils/authStorage';
import logo from '../assets/images/logo/syrex-logo.svg';
import './Navbar.css';

const Navbar = () => {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthed, setIsAuthed] = useState(() => Boolean(getAuthItem('authToken') && getAuthItem('userId')));
  const navRef = useRef(null);
  const location = useLocation();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const languages = ['English', 'Russian', 'Polish'];

  useEffect(() => scrollY.on('change', (latest) => setIsScrolled(latest > 50)), [scrollY]);

  useEffect(() => {
    const syncAuth = () => setIsAuthed(Boolean(getAuthItem('authToken') && getAuthItem('userId')));
    syncAuth();
    setIsMenuOpen(false);
    setIsLangOpen(false);
    window.addEventListener('storage', syncAuth);
    window.addEventListener('focus', syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('focus', syncAuth);
    };
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onPointerDown = (event) => {
      if (!navRef.current?.contains(event.target)) {
        setIsMenuOpen(false);
        setIsLangOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        setIsLangOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth > 1200) setIsMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const telegramLink = 'https://t.me/perexod_syrex';
  const discordLink = 'https://discord.gg/Y4GaYTtdA';
  const telegramIcon = <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M21.944 4.666c.233-1.094-.395-1.522-1.293-1.188L2.397 10.52c-1.246.486-1.228 1.18-.227 1.487l4.684 1.462 1.81 5.614c.222.613.112.856.756.856.497 0 .716-.226.994-.494l2.39-2.326 4.97 3.674c.915.505 1.575.244 1.803-.85L21.944 4.666ZM7.59 13.132l10.963-6.916c.548-.332 1.052-.154.64.212L10.08 14.65l-.354 3.763-2.136-5.281Z"/></svg>;

  const navItems = [
    { to: '/', label: t.nav.home, icon: <span className="icon-grid">⌘</span> },
    { to: '/#features', label: t.nav.features, icon: <Sparkles size={15} /> },
    { to: '/products', label: t.nav.programs, icon: <ShoppingBag size={15} /> },
    { to: '/online', label: 'Онлайн', icon: <Users size={15} /> },
    { to: '/friends', label: 'Друзья', icon: <UserPlus size={15} /> },
    {
      to: '/#inside-client',
      label: t.nav.support,
      icon: (
        <svg className="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="8" height="8" rx="1.5" />
          <rect x="13" y="3" width="8" height="5" rx="1.5" />
          <rect x="13" y="10" width="8" height="11" rx="1.5" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" />
        </svg>
      ),
    },
    { to: '/#creators', label: t.nav.faq, icon: <PlayCircle size={15} /> },
  ];

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/' && (!location.hash || location.hash === '#top');
    if (to === '/products' || to === '/online' || to === '/friends') return location.pathname === to;
    return location.pathname === '/' && location.hash === to.slice(1);
  };

  const authControl = (mobile = false) => {
    const className = mobile ? 'nav-mobile-auth' : 'login-link';
    if (!isAuthed) {
      return <Link to="/login" className={className} onClick={() => setIsMenuOpen(false)}>{t.nav.login}</Link>;
    }
    return <Link to="/profile" className={className} onClick={() => setIsMenuOpen(false)}>Личный кабинет</Link>;
  };

  return (
    <motion.nav
      ref={navRef}
      className={'navbar' + (isScrolled ? ' scrolled' : '')}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      aria-label="Site navigation"
    >
      <div className="nav-capsule">
        <Link to="/" className="logo-section" aria-label="Syrex, home" onClick={() => setIsMenuOpen(false)}>
          <span className="logo-badge"><img src={logo} alt="" className="logo-image" /></span>
          <span className="logo-text">Syrex</span>
        </Link>

        <div className="nav-links" aria-label="Main links">
          {navItems.map(({ to, label, icon }) => (
            <Link key={to} to={to} className={'nav-item' + (isActive(to) ? ' active' : '')}>
              {icon}<span>{label}</span>
            </Link>
          ))}
        </div>

        <div className="auth-action">{authControl()}</div>

        <div className="nav-right-actions">
          <a href={telegramLink} target="_blank" rel="noopener noreferrer" aria-label="Telegram Syrex" title="Telegram Syrex" className="theme-toggle" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", color: "inherit" }}>{telegramIcon}</a>
          <a href={discordLink} target="_blank" rel="noopener noreferrer" aria-label="Discord Syrex" title="Discord Syrex" className="theme-toggle" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", color: "inherit" }}><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M20.3 4.4a19.8 19.8 0 0 0-4.9-1.5.1.1 0 0 0-.08.04c-.21.38-.45.87-.61 1.25a18.2 18.2 0 0 0-5.49 0c-.16-.39-.4-.87-.62-1.25a.08.08 0 0 0-.08-.04 19.7 19.7 0 0 0-4.88 1.5.07.07 0 0 0-.03.03C.9 8.4.05 12.94.47 17.42a.08.08 0 0 0 .03.06c2.05 1.5 4.04 2.42 5.99 3.03a.08.08 0 0 0 .08-.03c.46-.63.88-1.3 1.23-2a.08.08 0 0 0-.04-.1 12.3 12.3 0 0 1-1.87-.89.08.08 0 0 1-.01-.13l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01l.37.29a.08.08 0 0 1-.01.13c-.6.34-1.22.64-1.87.89a.08.08 0 0 0-.04.11c.36.7.77 1.36 1.23 1.99a.08.08 0 0 0 .08.03c1.96-.61 3.95-1.52 6-3.03a.08.08 0 0 0 .03-.05c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.09-2.16-2.42s.96-2.42 2.16-2.42 2.18 1.1 2.16 2.42c0 1.33-.95 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.09-2.16-2.42s.96-2.42 2.16-2.42 2.18 1.1 2.16 2.42c0 1.33-.95 2.42-2.16 2.42Z"/></svg></a>
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}
          </button>

          <div className="lang-container">
            <button
              className={'lang-capsule' + (isLangOpen ? ' active' : '')}
              type="button"
              aria-expanded={isLangOpen}
              aria-haspopup="listbox"
              aria-label={'Language: ' + language}
              onClick={() => setIsLangOpen((open) => !open)}
            >
              <Globe size={17} />
              <span className="lang-label">{language}</span>
              <ChevronDown size={13} className="lang-arrow" />
            </button>
            <AnimatePresence>
              {isLangOpen && (
                <motion.div
                  className="lang-dropdown"
                  role="listbox"
                  aria-label="Choose language"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                >
                  {languages.map((lang) => (
                    <button
                      type="button"
                      role="option"
                      aria-selected={language === lang}
                      key={lang}
                      className={'lang-option' + (language === lang ? ' selected' : '')}
                      onClick={() => { setLanguage(lang); setIsLangOpen(false); }}
                    >
                      {lang}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            className="nav-menu-toggle"
            type="button"
            aria-controls="nav-mobile-panel"
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => { setIsMenuOpen((open) => !open); setIsLangOpen(false); }}
          >
            {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="nav-mobile-panel"
            className="nav-mobile-panel"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div className="nav-mobile-links">
              {navItems.map(({ to, label, icon }) => (
                <Link
                  key={to}
                  to={to}
                  className={'nav-mobile-item' + (isActive(to) ? ' active' : '')}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {icon}<span>{label}</span>
                </Link>
              ))}
            </div>
            <div className="nav-mobile-footer">{authControl(true)}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
