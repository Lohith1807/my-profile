import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

const Projects = ({ projects = [] }) => {
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    if (!selectedProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedProject]);

  const closeModal = () => setSelectedProject(null);

  return (
    <section id="projects" className="section reveal">
      <div className="section-header">
        <span className="subtitle">Showcase</span>
        <h2 className="section-title">My Projects</h2>
        <div className="title-underline"></div>
      </div>
      
      <div className="projects-grid">
        {projects.map((project, index) => (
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

      {selectedProject && createPortal(
        <div className="project-modal-overlay" onClick={closeModal}>
          <div className="project-modal-content" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="close-modal-btn" onClick={closeModal} aria-label="Close modal">
              <i className="fa-solid fa-xmark"></i>
            </button>
            {selectedProject.image && (
              <div className="modal-project-image">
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
    </section>
  );
};

export default Projects;
