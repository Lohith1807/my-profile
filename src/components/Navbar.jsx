import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

const Navbar = ({ isVisible, onLogoTap, isAdminLoggedIn, activePage, onSelectPage }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    if (!isOpen) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [isOpen]);

  useEffect(() => {
    const handleScroll = () => {
      if (activePage !== 'portfolio') return;
      const sections = ['home', 'about', 'projects', 'certifications', 'experience', 'contact'];
      let currentSection = 'home';
      
      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160 && rect.bottom >= 160) {
            currentSection = sectionId;
          }
        }
      }
      setActiveSection(currentSection);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activePage]);

  const handleLinkClick = (e, id) => {
    e.preventDefault();
    setActiveSection(id);
    if (onSelectPage) onSelectPage('portfolio');
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
    setIsOpen(false);
  };

  const handleEditProfileClick = (e) => {
    e.preventDefault();
    if (onSelectPage) onSelectPage('edit-profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsOpen(false);
  };

  const navLinks = [
    { id: 'home', label: 'Home', icon: 'fa-solid fa-house' },
    { id: 'about', label: 'About', icon: 'fa-solid fa-user' },
    { id: 'projects', label: 'Projects', icon: 'fa-solid fa-folder-open' },
    { id: 'certifications', label: 'Certifications', icon: 'fa-solid fa-award' },
    { id: 'experience', label: 'Experience', icon: 'fa-solid fa-briefcase' },
    { id: 'contact', label: 'Contact Me', icon: 'fa-solid fa-envelope' }
  ];

  return (
    <nav className={`navbar ${isVisible ? 'visible' : ''}`}>
      <div className="nav-container">
        <a
          href="#"
          className="nav-logo"
          onClick={(e) => {
            handleLinkClick(e, 'home');
            if (onLogoTap) onLogoTap();
          }}
        >
          <span className="logo-bracket">&lt;</span>K.<span className="logo-name">LOHITH</span><span className="logo-bracket">/&gt;</span>
        </a>
        <button 
          className={`hamburger ${isOpen ? 'active' : ''}`} 
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle navigation"
        >
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </button>
        <ul className="nav-menu">
          {navLinks.map((item) => (
            <li key={item.id} className="nav-item">
              <a
                href={`#${item.id}`}
                className={`nav-link ${activePage === 'portfolio' && activeSection === item.id ? 'active' : ''}`}
                onClick={(e) => handleLinkClick(e, item.id)}
              >
                {item.label}
              </a>
            </li>
          ))}
          {isAdminLoggedIn && (
            <li className="nav-item">
              <a
                href="#edit-profile"
                className={`nav-link ${activePage === 'edit-profile' ? 'active' : ''}`}
                onClick={handleEditProfileClick}
              >
                My Profile
              </a>
            </li>
          )}
        </ul>
      </div>

      {isOpen && createPortal(
        <>
          <div className="mobile-backdrop" onClick={() => setIsOpen(false)} />
          <div className="mobile-bottom-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-handle" />
            <div className="mobile-section-label">Navigation</div>
            <div className="mobile-grid-2">
              {navLinks.map((item) => {
                const isActive = activePage === 'portfolio' && activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`mobile-grid-btn ${isActive ? 'mobile-grid-btn-active' : ''}`}
                    onClick={(e) => handleLinkClick(e, item.id)}
                  >
                    <i className={item.icon}></i>
                    <span>{item.label}</span>
                  </button>
                );
              })}
              {isAdminLoggedIn && (
                <button
                  type="button"
                  className={`mobile-grid-btn ${activePage === 'edit-profile' ? 'mobile-grid-btn-active' : ''}`}
                  onClick={handleEditProfileClick}
                  style={{ gridColumn: '1 / -1' }}
                >
                  <i className="fa-solid fa-user-gear"></i>
                  <span>My Profile</span>
                </button>
              )}
            </div>
          </div>
        </>,
        document.body
      )}
    </nav>
  );
};

export default Navbar;
