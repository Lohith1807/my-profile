import React, { useState } from 'react';
import Pagination from './Pagination.jsx';

const PAGE_SIZE = 20;

const Certifications = ({ certificates = [] }) => {
  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(certificates.length / PAGE_SIZE);
  const visibleCerts = certificates.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <section id="certifications" className="section reveal">
      <div className="section-header">
        <span className="subtitle">Achievements</span>
        <h2 className="section-title">Certifications</h2>
        <div className="title-underline"></div>
      </div>

      <div className="certs-grid">
        {visibleCerts.map((cert, index) => (
          <a
            key={cert._id || index}
            href={cert.pdf}
            target="_blank"
            rel="noopener noreferrer"
            className="cert-card flat-card"
          >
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

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </section>
  );
};

export default Certifications;
