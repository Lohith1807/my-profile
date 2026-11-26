import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from './components/Navbar';
import Home from './components/Home';
import Projects from './components/Projects';
import Certifications from './components/Certifications';
import Experience from './components/Experience';
import Contact from './components/Contact';
import AdminModal from './components/AdminModal';
import EditProfilePage from './components/EditProfilePage';
import {
  defaultPersonalDetails,
  defaultCertificates,
  defaultProjects,
  defaultExperience
} from './data/defaultPortfolio';

function App() {
  const [isExploreClicked, setIsExploreClicked] = useState(false);
  const [isNavbarVisible, setIsNavbarVisible] = useState(false);
  const [isMainContentVisible, setIsMainContentVisible] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminToken, setAdminToken] = useState('');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [activePage, setActivePage] = useState('portfolio');
  const [isProfileSettled, setIsProfileSettled] = useState(false);

  const [portfolioData, setPortfolioData] = useState({
    dbConnected: false,
    dbName: 'lokiportfoilo',
    personalDetails: defaultPersonalDetails,
    certificates: defaultCertificates,
    projects: defaultProjects,
    experience: defaultExperience
  });

  const profilePicRef = useRef(null);
  const landingZoneRef = useRef(null);
  const tapTimestampsRef = useRef([]);

  const fetchPortfolio = useCallback(async () => {
    try {
      const res = await fetch('/api/portfolio');
      if (!res.ok) return;
      const data = await res.json();
      setPortfolioData({
        dbConnected: Boolean(data.dbConnected),
        dbName: data.dbName || 'lokiportfoilo',
        personalDetails: data.personalDetails || defaultPersonalDetails,
        certificates: Array.isArray(data.certificates) ? data.certificates : defaultCertificates,
        projects: Array.isArray(data.projects) ? data.projects : defaultProjects,
        experience: Array.isArray(data.experience) ? data.experience : defaultExperience
      });
    } catch {
      // Backend not running yet; keep default fallback data
    }
  }, []);

  useEffect(() => {
    localStorage.removeItem('loki_admin_token');
    fetchPortfolio();
  }, [fetchPortfolio]);

  useEffect(() => {
    if (!adminToken) {
      setIsAdminLoggedIn(false);
      return;
    }
    fetch('/api/auth/verify', {
      headers: { Authorization: `Bearer ${adminToken}` }
    })
      .then((res) => {
        if (res.ok) {
          setIsAdminLoggedIn(true);
        } else {
          setAdminToken('');
          setIsAdminLoggedIn(false);
        }
      })
      .catch(() => setIsAdminLoggedIn(false));
  }, [adminToken]);

  const handleLogoTap = () => {
    const now = Date.now();
    const recent = tapTimestampsRef.current.filter((t) => now - t < 1200);
    recent.push(now);
    tapTimestampsRef.current = recent;

    if (recent.length >= 3) {
      tapTimestampsRef.current = [];
      if (isAdminLoggedIn) {
        setActivePage('edit-profile');
      } else {
        setIsAdminOpen(true);
      }
    }
  };

  const handleLoginSuccess = (newToken) => {
    setAdminToken(newToken);
    setIsAdminLoggedIn(true);
    setActivePage('edit-profile');
  };

  const handleLogout = () => {
    setAdminToken('');
    setIsAdminLoggedIn(false);
    setActivePage('portfolio');
  };

  // Lock page scroll while landing overlay is active
  useEffect(() => {
    if (!isMainContentVisible) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [isMainContentVisible]);

  // Force scroll to top on mount and dynamic alignment of landing avatar
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });

    const updatePosition = () => {
      if (!isExploreClicked) {
        const placeholder = document.getElementById('landing-avatar-placeholder');
        const profileEl = profilePicRef.current;
        if (placeholder && profileEl) {
          const rect = placeholder.getBoundingClientRect();
          profileEl.style.position = 'fixed';
          profileEl.style.top = `${rect.top}px`;
          profileEl.style.left = `${rect.left}px`;
          profileEl.style.width = `${rect.width}px`;
          profileEl.style.height = `${rect.height}px`;
          profileEl.style.transform = 'none';
        }
      }
    };

    updatePosition();
    const timer = setTimeout(updatePosition, 100);
    const timer2 = setTimeout(updatePosition, 350);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updatePosition);
    }

    const overlayEl = document.getElementById('landing-overlay');
    let resizeObserver;
    if (overlayEl && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updatePosition);
      resizeObserver.observe(overlayEl);
    }

    window.addEventListener('resize', updatePosition);
    return () => {
      clearTimeout(timer);
      clearTimeout(timer2);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', updatePosition);
    };
  }, [isExploreClicked, portfolioData]);

  const handleExplore = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.body.style.overflow = 'hidden';

    const profileEl = profilePicRef.current;
    const zoneEl = landingZoneRef.current;

    if (profileEl && zoneEl) {
      setIsExploreClicked(true);
      profileEl.offsetHeight;

      const destRect = zoneEl.getBoundingClientRect();

      profileEl.style.top = `${destRect.top}px`;
      profileEl.style.left = `${destRect.left}px`;
      profileEl.style.width = `${destRect.width}px`;
      profileEl.style.height = `${destRect.height}px`;
      profileEl.style.borderRadius = '4px';
      profileEl.style.borderColor = 'rgba(255, 255, 255, 0.1)';
      profileEl.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.4)';

      setTimeout(() => {
        setIsNavbarVisible(true);
        setIsMainContentVisible(true);
        document.body.style.overflow = '';
      }, 300);

      let settled = false;
      const settleProfile = () => {
        if (settled) return;
        settled = true;
        profileEl.removeEventListener('transitionend', onTransitionEnd);
        setIsProfileSettled(true);
        initScrollObserver();
      };

      const onTransitionEnd = (e) => {
        if (e.propertyName === 'top' || e.propertyName === 'width') {
          settleProfile();
        }
      };

      profileEl.addEventListener('transitionend', onTransitionEnd);
      setTimeout(settleProfile, 650);
    }
  };

  const initScrollObserver = useCallback(() => {
    const revealElements = document.querySelectorAll('.reveal');
    if (!revealElements.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0,
      rootMargin: '0px 0px 120px 0px'
    });

    revealElements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 120) {
        el.classList.add('active');
      } else {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isMainContentVisible && activePage === 'portfolio') {
      const timer = setTimeout(() => {
        initScrollObserver();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isMainContentVisible, activePage, initScrollObserver]);

  const pd = portfolioData.personalDetails;

  return (
    <>
      <div className="bg-grid-overlay"></div>
      <div className="bg-noise-overlay"></div>
      <div className="scanline-overlay"></div>
      <div className="bg-glow-1"></div>
      <div className="bg-glow-2"></div>

      {/* 1. LANDING PAGE OVERLAY */}
      <div id="landing-overlay" className={isExploreClicked ? 'fade-out' : ''}>
        <div id="landing-avatar-placeholder"></div>
        <div className="landing-text">
          <h1 className="landing-title">
            <span className="logo-bracket">&lt;</span>K.<span className="logo-name">LOHITH</span><span className="logo-bracket">/&gt;</span>
          </h1>
          <p className="landing-subtitle">{pd.landingSubtitle}</p>
          <div className="landing-about">
            <div className="landing-about-row">
              <span><i className="fa-solid fa-building-columns"></i> {pd.landingUniversity}</span>
              <span><i className="fa-solid fa-graduation-cap"></i> {pd.landingDegree}</span>
              <span><i className="fa-solid fa-location-dot"></i> {pd.landingLocation}</span>
            </div>
          </div>
          <button
            id="explore-btn"
            className="explore-btn"
            onClick={handleExplore}
          >
            Explore Portfolio
          </button>
        </div>
      </div>

      {/* TRANSITIONAL PROFILE PICTURE CONTAINER */}
      {!isProfileSettled && (
        <div id="profile-pic-container" ref={profilePicRef}>
          <img src="/profile.svg" alt="K Lohith - Profile Picture" />
        </div>
      )}

      {/* 2. NAVBAR */}
      <Navbar
        isVisible={isNavbarVisible}
        onLogoTap={handleLogoTap}
        isAdminLoggedIn={isAdminLoggedIn}
        activePage={activePage}
        onSelectPage={setActivePage}
      />

      {/* MAIN LAYOUT */}
      <main className={`main-content ${isMainContentVisible ? 'visible' : ''}`}>
        {isAdminLoggedIn && activePage === 'edit-profile' ? (
          <EditProfilePage
            token={adminToken}
            portfolioData={portfolioData}
            onRefreshPortfolio={fetchPortfolio}
            onBackToPortfolio={() => setActivePage('portfolio')}
            onLogout={handleLogout}
          />
        ) : (
          <>
            <Home landingZoneRef={landingZoneRef} personalDetails={pd} isProfileSettled={isProfileSettled} />
            <Projects projects={portfolioData.projects} />
            <Certifications certificates={portfolioData.certificates} />
            <Experience experience={portfolioData.experience} />
            <Contact socials={pd.socials} />
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer>
        <div className="footer-content">
          <p>{pd.footerText || '© 2026 K Lohith. All Rights Reserved.'}</p>
          <p>Email: <a href={`mailto:${pd.footerEmail || 'lohithreddy1819@gmail.com'}`}>{pd.footerEmail || 'lohithreddy1819@gmail.com'}</a></p>
        </div>
      </footer>

      {/* ADMIN LOGIN MODAL */}
      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </>
  );
}

export default App;
