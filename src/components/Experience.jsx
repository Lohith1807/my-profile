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
            <div className="project-icon-box">
              <i className="fa-solid fa-briefcase"></i>
            </div>
            <h3 className="project-name">{item.title}</h3>
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '1rem', fontSize: '1rem' }}>{item.institution}</h4>
            <p className="project-desc">{item.desc}</p>
            <div className="project-tags">
              <span><i className="fa-regular fa-calendar" style={{ marginRight: '5px' }}></i>{item.date}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Experience;
