import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock.js';
import ImageLightbox from './ImageLightbox.jsx';
import Pagination from './Pagination.jsx';

const PAGE_SIZE = 20;

const Projects = ({ projects = [] }) => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [page, setPage] = useState(1);

  useBodyScrollLock(Boolean(selectedProject));

  const totalPages = Math.ceil(projects.length / PAGE_SIZE);
  const visibleProjects = projects.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const closeModal = () => setSelectedProject(null);

  return (
    <section id="projects" className="section reveal">
      <div className="section-header">
        <span className="subtitle">Showcase</span>
        <h2 className="section-title">My Projects</h2>
        <div className="title-underline"></div>
      </div>

      <div className="projects-grid">
        {visibleProjects.map((project, index) => (
          <div key={project._id || index} className="project-card flat-card interactive-card" onClick={() => setSelectedProject(project)}>
            {project.image && (
              <div className="project-banner">
                <img src={project.image} alt={project.name} />
              </div>
            )}
            <div className="project-card-body">
              <div className="project-title-row">
                <div className="project-icon-box">
                  <i className={project.icon || 'fa-solid fa-code'}></i>
                </div>
                <h3 className="project-name">{project.name}</h3>
              </div>
              <p className="project-desc">{project.desc}</p>
              <div className="project-tags">
                {(project.tags || []).map((tag, tIndex) => (
                  <span key={tIndex}>{tag}</span>
                ))}
              </div>
              <div className="project-links">
                <button
                  type="button"
                  className="btn-link"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedProject(project);
                  }}
                >
                  View Details <i className="fa-solid fa-arrow-right"></i>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {selectedProject && createPortal(
        <div className="project-modal-overlay" onClick={closeModal}>
          <div className="project-modal-content" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="close-modal-btn" onClick={closeModal} aria-label="Close modal">
              <i className="fa-solid fa-xmark"></i>
            </button>
            {selectedProject.image && (
              <div
                className="modal-project-image"
                style={{ cursor: 'zoom-in' }}
                onClick={() => setLightboxImage({ src: selectedProject.image, alt: selectedProject.name })}
                title="Click to zoom"
              >
                <img src={selectedProject.image} alt={selectedProject.name} />
              </div>
            )}
            <div className="modal-icon-box">
              <i className={selectedProject.icon || 'fa-solid fa-code'}></i>
            </div>
            <h2 className="modal-project-name">{selectedProject.name}</h2>
            <div className="modal-tags">
              {(selectedProject.tags || []).map((tag, idx) => (
                <span key={idx} className="modal-tag">{tag}</span>
              ))}
            </div>
            <p className="modal-project-desc">{selectedProject.desc}</p>

            <div className="modal-action-links">
              {selectedProject.link && (
                <a href={selectedProject.link} target="_blank" rel="noopener noreferrer" className="hero-btn btn-secondary">
                  <i className="fa-brands fa-github"></i> GitHub
                </a>
              )}
              {selectedProject.deployLink && (
                <a href={selectedProject.deployLink} target="_blank" rel="noopener noreferrer" className="hero-btn btn-primary">
                  <i className="fa-solid fa-external-link-alt"></i> Live Demo
                </a>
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

export default Projects;
