import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock.js';
import ImageLightbox from './ImageLightbox.jsx';

const Experience = ({ experience = [] }) => {
  const [selectedExp, setSelectedExp] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);

  useBodyScrollLock(Boolean(selectedExp));

  const closeModal = () => setSelectedExp(null);

  const openProof = async (url, label) => {
    if (!url) return;
    if (url.startsWith('data:image/')) {
      setLightboxImage({ src: url, alt: label });
      return;
    }
    if (url.startsWith('data:application/pdf')) {
      try {
        const res = await fetch(url);
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, '_blank', 'noopener,noreferrer');
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
        return;
      } catch {
        // Fallback to direct open
      }
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="experience" className="section reveal">
      <div className="section-header">
        <span className="subtitle">Career</span>
        <h2 className="section-title">Experience</h2>
        <div className="title-underline"></div>
      </div>

      <div className="projects-grid">
        {experience.map((item, index) => {
          const hasProof = Boolean(item.offerLetterUrl || item.completionCertUrl);
          return (
            <div
              key={item._id || index}
              className={`project-card flat-card${hasProof ? ' interactive-card' : ''}`}
              onClick={hasProof ? () => setSelectedExp(item) : undefined}
            >
              <div className="project-card-body">
                <div className="project-title-row">
                  <div className="project-icon-box">
                    <i className="fa-solid fa-briefcase"></i>
                  </div>
                  <h3 className="project-name">{item.title}</h3>
                </div>
                <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.75rem', fontSize: '0.95rem' }}>{item.institution}</h4>
                <p className="project-desc">{item.desc}</p>
                <div className="project-tags">
                  <span><i className="fa-regular fa-calendar" style={{ marginRight: '5px' }}></i>{item.date}</span>
                </div>
                {hasProof && (
                  <div className="project-links">
                    <button
                      type="button"
                      className="btn-link"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedExp(item);
                      }}
                    >
                      View Proof <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {selectedExp && createPortal(
        <div className="project-modal-overlay" onClick={closeModal}>
          <div className="project-modal-content" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="close-modal-btn" onClick={closeModal} aria-label="Close modal">
              <i className="fa-solid fa-xmark"></i>
            </button>
            <div className="modal-icon-box">
              <i className="fa-solid fa-briefcase"></i>
            </div>
            <h2 className="modal-project-name">{selectedExp.title}</h2>
            <div className="modal-tags">
              <span className="modal-tag">{selectedExp.institution}</span>
              <span className="modal-tag">
                <i className="fa-regular fa-calendar" style={{ marginRight: '5px' }}></i>
                {selectedExp.date}
              </span>
            </div>
            <p className="modal-project-desc">{selectedExp.desc}</p>

            <div className="modal-action-links">
              {selectedExp.offerLetterUrl && (
                <button
                  type="button"
                  className="hero-btn btn-secondary"
                  onClick={() => openProof(selectedExp.offerLetterUrl, `${selectedExp.institution} — Offer Letter`)}
                >
                  <i className="fa-solid fa-file-contract"></i> Offer Letter
                </button>
              )}
              {selectedExp.completionCertUrl && (
                <button
                  type="button"
                  className="hero-btn btn-primary"
                  onClick={() => openProof(selectedExp.completionCertUrl, `${selectedExp.institution} — Completion Certificate`)}
                >
                  <i className="fa-solid fa-certificate"></i> Completion Certificate
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {lightboxImage && (
        <ImageLightbox
          src={lightboxImage.src}
          alt={lightboxImage.alt}
          onClose={() => setLightboxImage(null)}
        />
      )}
    </section>
  );
};

export default Experience;
