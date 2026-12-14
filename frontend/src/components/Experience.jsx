import React from 'react';

const Experience = ({ experience = [] }) => {
  return (
    <section id="experience" className="section reveal">
      <div className="section-header">
        <span className="subtitle">Career</span>
        <h2 className="section-title">Experience</h2>
        <div className="title-underline"></div>
      </div>

      <div className="projects-grid">
        {experience.map((item, index) => (
          <div key={item._id || index} className="project-card flat-card">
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
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Experience;
