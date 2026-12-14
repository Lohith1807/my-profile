import React from 'react';
import Navbar from '../components/Navbar.jsx';

const MainLayout = ({
  isNavbarVisible,
  isMainContentVisible,
  onLogoTap,
  isAdminLoggedIn,
  activePage,
  onSelectPage,
  footerText,
  footerEmail,
  children
}) => {
  return (
    <>
      <Navbar
        isVisible={isNavbarVisible}
        onLogoTap={onLogoTap}
        isAdminLoggedIn={isAdminLoggedIn}
        activePage={activePage}
        onSelectPage={onSelectPage}
      />

      <main className={`main-content ${isMainContentVisible ? 'visible' : ''}`}>
        {children}
      </main>

      <footer>
        <div className="footer-content">
          <p>{footerText || '© 2026 K Lohith. All Rights Reserved.'}</p>
          <p>
            Email:{' '}
            <a href={`mailto:${footerEmail || 'lohithreddy1819@gmail.com'}`}>
              {footerEmail || 'lohithreddy1819@gmail.com'}
            </a>
          </p>
        </div>
      </footer>
    </>
  );
};

export default MainLayout;
