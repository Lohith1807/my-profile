import React, { useState, useEffect, useRef, useCallback } from 'react';
import Home from './components/Home.jsx';
import Projects from './components/Projects.jsx';
import Certifications from './components/Certifications.jsx';
import Experience from './components/Experience.jsx';
import Contact from './components/Contact.jsx';
import AdminModal from './components/AdminModal.jsx';
import EditProfilePage from './components/EditProfilePage.jsx';
import BrandLogo from './components/BrandLogo.jsx';
import { LandingSkeleton } from './components/Skeleton.jsx';
import MainLayout from './layouts/MainLayout.jsx';
import { useAuth } from './hooks/useAuth.js';
import { useBodyScrollLock } from './hooks/useBodyScrollLock.js';
import { portfolioService } from './services/portfolioService.js';
import { readPortfolioCache, writePortfolioCache } from './utils/portfolioCache.js';
import {
  defaultPersonalDetails,
  defaultCertificates,
  defaultProjects,
  defaultExperience
} from './data/defaultPortfolio.js';

function App() {
  const cachedPortfolio = React.useMemo(() => readPortfolioCache(), []);
  const { isLoggedIn, loginWithToken, logout } = useAuth();
  const [isExploreClicked, setIsExploreClicked] = useState(false);
  const [isNavbarVisible, setIsNavbarVisible] = useState(false);
  const [isMainContentVisible, setIsMainContentVisible] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [activePage, setActivePage] = useState('portfolio');
  const [isProfileSettled, setIsProfileSettled] = useState(false);
  const [isLoadingPortfolio, setIsLoadingPortfolio] = useState(() => !cachedPortfolio);

  const [portfolioData, setPortfolioData] = useState(() => ({
    dbConnected: Boolean(cachedPortfolio),
    personalDetails: cachedPortfolio?.personalDetails || null,
    certificates: cachedPortfolio?.certificates || [],
    projects: cachedPortfolio?.projects || [],
    experience: cachedPortfolio?.experience || []
  }));

  const profilePicRef = useRef(null);
  const landingZoneRef = useRef(null);
  const tapTimestampsRef = useRef([]);

  useBodyScrollLock(!isMainContentVisible);

  const fetchPortfolio = useCallback(async (fresh = false) => {
    if (!fresh && !cachedPortfolio) {
      portfolioService
        .getLanding()
        .then((landing) => {
          if (landing?.personalDetails) {
            setPortfolioData((prev) => ({
              ...prev,
              dbConnected: Boolean(landing.dbConnected),
              personalDetails: prev.personalDetails || landing.personalDetails
            }));
            setIsLoadingPortfolio(false);
          }
        })
        .catch(() => {});
    }

    try {
      const data = await portfolioService.getPortfolio(fresh);
      const nextPortfolio = {
        dbConnected: Boolean(data.dbConnected),
        personalDetails: data.personalDetails || defaultPersonalDetails,
        certificates: Array.isArray(data.certificates) ? data.certificates : defaultCertificates,
        projects: Array.isArray(data.projects) ? data.projects : defaultProjects,
        experience: Array.isArray(data.experience) ? data.experience : defaultExperience
      };

      setPortfolioData(nextPortfolio);
      if (data.dbConnected && data.personalDetails) {
        writePortfolioCache(nextPortfolio);
      }
    } catch {
      setPortfolioData((prev) => ({
        ...prev,
        personalDetails: prev.personalDetails || defaultPersonalDetails,
        certificates: prev.certificates.length ? prev.certificates : defaultCertificates,
        projects: prev.projects.length ? prev.projects : defaultProjects,
        experience: prev.experience.length ? prev.experience : defaultExperience
      }));
    } finally {
      setIsLoadingPortfolio(false);
    }
  }, [cachedPortfolio]);

  useEffect(() => {
    fetchPortfolio();
  }, [fetchPortfolio]);

  const handleLogoTap = () => {
    const now = Date.now();
    const recent = tapTimestampsRef.current.filter((t) => now - t < 1200);
    recent.push(now);
    tapTimestampsRef.current = recent;

    if (recent.length >= 3) {
      tapTimestampsRef.current = [];
      if (isLoggedIn) {
        setActivePage('edit-profile');
      } else {
        setIsAdminOpen(true);
      }
    }
  };

  const handleLoginSuccess = (newToken) => {
    loginWithToken(newToken);
    setActivePage('edit-profile');
  };

  const handleLogout = () => {
    logout();
    setActivePage('portfolio');
  };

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
  }, [isExploreClicked, portfolioData, isLoadingPortfolio]);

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

  const pd = portfolioData.personalDetails;

  if (isLoadingPortfolio || !pd) {
    return <LandingSkeleton />;
  }

  return (
    <>
      <div className="bg-grid-overlay"></div>
      <div className="bg-noise-overlay"></div>
      <div className="scanline-overlay"></div>
      <div className="bg-glow-1"></div>
      <div className="bg-glow-2"></div>

      <div id="landing-overlay" className={isExploreClicked ? 'fade-out' : ''}>
        <div id="landing-avatar-placeholder"></div>
        <div className="landing-text">
          <h1 className="landing-title">
            <BrandLogo />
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
            type="button"
            className="explore-btn"
            onClick={handleExplore}
          >
            Explore Portfolio
          </button>
        </div>
      </div>

      {!isProfileSettled && (
        <div id="profile-pic-container" ref={profilePicRef}>
          <img src={pd.profileImage || '/profile.svg'} alt="K Lohith - Profile Picture" />
        </div>
      )}

      <MainLayout
        isNavbarVisible={isNavbarVisible}
        isMainContentVisible={isMainContentVisible}
        onLogoTap={handleLogoTap}
        isAdminLoggedIn={isLoggedIn}
        activePage={activePage}
        onSelectPage={setActivePage}
        footerText={pd.footerText}
        footerEmail={pd.footerEmail}
      >
        {isLoggedIn && activePage === 'edit-profile' ? (
          <EditProfilePage
            portfolioData={portfolioData}
            onRefreshPortfolio={() => fetchPortfolio(true)}
            onBackToPortfolio={() => setActivePage('portfolio')}
            onLogout={handleLogout}
          />
        ) : (
          <>
            <Home landingZoneRef={landingZoneRef} personalDetails={pd} isProfileSettled={isProfileSettled} />
            <Experience experience={portfolioData.experience} />
            <Projects projects={portfolioData.projects} />
            <Certifications certificates={portfolioData.certificates} />
            <Contact socials={pd.socials} />
          </>
        )}
      </MainLayout>

      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </>
  );
}

export default App;
