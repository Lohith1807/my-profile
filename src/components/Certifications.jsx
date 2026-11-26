import React, { useState } from 'react';

const Certifications = ({ certificates = [] }) => {
  return (
    <section id="certifications" className="section reveal">
      <div className="section-header">
        <span className="subtitle">Credentials</span>
        <h2 className="section-title">Certifications</h2>
        <div className="title-underline"></div>
      </div>

      <div className="certs-grid">
        {certificates.map((cert, index) => (
          <a
            key={cert._id || index}
            href={cert.pdf}
            target="_blank"
            rel="noopener noreferrer"
            className="cert-card flat-card"
          >
            {/* Square Logo box */}
            <div
              className="cert-logo-box"
              style={
                cert.logoImage
                  ? { background: 'var(--muted)', borderColor: 'var(--border-color)' }
                  : { background: (cert.color || '#da070a') + '22', borderColor: (cert.color || '#da070a') + '55' }
              }
            >
              {cert.logoImage ? (
                <img src={cert.logoImage} alt={cert.name} className="cert-logo-img" />
              ) : (
                <i className={cert.logo || 'fa-solid fa-award'} style={{ color: cert.color || '#da070a' }}></i>
              )}
            </div>

            <div className="cert-info">
              <h3 className="cert-name">{cert.name}</h3>
              <p className="cert-issuer">{cert.issuer}</p>
              <div className="cert-tags">
                {(cert.tags || []).map((tag, i) => <span key={i}>{tag}</span>)}
              </div>
            </div>

            <div className="cert-view-btn">
              <i className="fa-solid fa-file-pdf"></i> View PDF
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};

export default Certifications;
