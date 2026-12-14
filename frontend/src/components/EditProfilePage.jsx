import React, { useState, useEffect } from 'react';
import { portfolioService } from '../services/portfolioService.js';
import { useDialog } from '../hooks/useDialog.js';
import { env } from '../config/env.js';
import { readFileAsDataUrl, validateImageFile, validatePdfFile, resolveApiUrl } from '../utils/fileUtils.js';

const EditProfilePage = ({
  portfolioData,
  onRefreshPortfolio,
  onBackToPortfolio,
  onLogout
}) => {
  const { showConfirm } = useDialog();
  const [activeSection, setActiveSection] = useState('home');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [personalForm, setPersonalForm] = useState(portfolioData.personalDetails);

  const [editingCertId, setEditingCertId] = useState(null);
  const [certForm, setCertForm] = useState({
    name: '',
    issuer: '',
    year: '2025',
    logo: 'fa-solid fa-award',
    logoImage: '',
    color: '#da070a',
    pdf: '',
    tags: ''
  });

  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectForm, setProjectForm] = useState({
    name: '',
    desc: '',
    icon: 'fa-solid fa-code',
    image: '',
    tags: '',
    link: 'https://github.com/Lohith1807',
    deployLink: ''
  });

  const [editingExpId, setEditingExpId] = useState(null);
  const [expForm, setExpForm] = useState({
    title: '',
    institution: '',
    date: '',
    desc: '',
    offerLetterUrl: '',
    completionCertUrl: ''
  });

  useEffect(() => {
    setPersonalForm(portfolioData.personalDetails);
  }, [portfolioData.personalDetails]);

  const notify = (type, text) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg({ type: '', text: '' }), 4000);
  };

  const savePersonalDetails = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await portfolioService.updatePersonalDetails(personalForm);
      await onRefreshPortfolio();
      notify('success', 'Saved changes.');
    } catch (err) {
      notify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const errMsg = validatePdfFile(file, env.maxPdfBytes);
    if (errMsg) {
      notify('error', errMsg);
      e.target.value = '';
      return;
    }
    setUploadingResume(true);
    try {
      const data = await portfolioService.uploadResume(file);
      setPersonalForm((prev) => ({ ...prev, resumeUrl: data.resumeUrl }));
      await onRefreshPortfolio();
      notify('success', `Uploaded "${file.name}" and updated resume.`);
    } catch (err) {
      notify('error', err.message);
    } finally {
      setUploadingResume(false);
      e.target.value = '';
    }
  };

  const handleProfilePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const errMsg = validateImageFile(file, env.maxCertLogoBytes);
    if (errMsg) {
      notify('error', errMsg);
      e.target.value = '';
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPersonalForm((prev) => ({ ...prev, profileImage: dataUrl }));
      notify('success', `Photo "${file.name}" ready. Click Save Home Section to store in MongoDB.`);
    } catch (err) {
      notify('error', err.message);
    } finally {
      e.target.value = '';
    }
  };

  const resetCertForm = () => {
    setEditingCertId(null);
    setCertForm({
      name: '',
      issuer: '',
      year: '2025',
      logo: 'fa-solid fa-award',
      logoImage: '',
      color: '#da070a',
      pdf: '',
      tags: ''
    });
  };

  const handleCertLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const errMsg = validateImageFile(file, env.maxCertLogoBytes);
    if (errMsg) {
      notify('error', errMsg);
      e.target.value = '';
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setCertForm((prev) => ({ ...prev, logoImage: dataUrl }));
      notify('success', `Logo "${file.name}" ready. Click Add/Update Certificate to save.`);
    } catch (err) {
      notify('error', err.message);
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveCert = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...certForm,
      tags: typeof certForm.tags === 'string'
        ? certForm.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : certForm.tags
    };
    try {
      if (editingCertId) {
        await portfolioService.updateItem('certificates', editingCertId, payload);
      } else {
        await portfolioService.createItem('certificates', payload);
      }
      resetCertForm();
      await onRefreshPortfolio();
      notify('success', editingCertId ? 'Certificate updated.' : 'Certificate added.');
    } catch (err) {
      notify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCert = async (id) => {
    const confirmed = await showConfirm('Are you sure you want to delete this certificate?', 'Delete Certificate');
    if (!confirmed) return;
    try {
      await portfolioService.deleteItem('certificates', id);
      await onRefreshPortfolio();
      notify('success', 'Certificate deleted.');
    } catch (err) {
      notify('error', err.message);
    }
  };

  const resetProjectForm = () => {
    setEditingProjectId(null);
    setProjectForm({
      name: '',
      desc: '',
      icon: 'fa-solid fa-code',
      image: '',
      tags: '',
      link: 'https://github.com/Lohith1807',
      deployLink: ''
    });
  };

  const handleProjectImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const errMsg = validateImageFile(file, env.maxImageBytes);
    if (errMsg) {
      notify('error', errMsg);
      e.target.value = '';
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setProjectForm((prev) => ({ ...prev, image: dataUrl }));
      notify('success', `Image "${file.name}" ready. Click Add/Update Project to save.`);
    } catch (err) {
      notify('error', err.message);
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...projectForm,
      deployLink: projectForm.deployLink.trim() || null,
      tags: typeof projectForm.tags === 'string'
        ? projectForm.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : projectForm.tags
    };
    try {
      if (editingProjectId) {
        await portfolioService.updateItem('projects', editingProjectId, payload);
      } else {
        await portfolioService.createItem('projects', payload);
      }
      resetProjectForm();
      await onRefreshPortfolio();
      notify('success', editingProjectId ? 'Project updated.' : 'Project added.');
    } catch (err) {
      notify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (id) => {
    const confirmed = await showConfirm('Are you sure you want to delete this project?', 'Delete Project');
    if (!confirmed) return;
    try {
      await portfolioService.deleteItem('projects', id);
      await onRefreshPortfolio();
      notify('success', 'Project deleted.');
    } catch (err) {
      notify('error', err.message);
    }
  };

  const resetExpForm = () => {
    setEditingExpId(null);
    setExpForm({
      title: '',
      institution: '',
      date: '',
      desc: '',
      offerLetterUrl: '',
      completionCertUrl: ''
    });
  };

  const handleExpProofUpload = async (e, field, label) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImage = file.type.startsWith('image/');
    if (!isPdf && !isImage) {
      notify('error', 'Please select a PDF or image file (PNG, JPG, WebP).');
      e.target.value = '';
      return;
    }
    if (file.size > env.maxProjectImageBytes) {
      notify('error', `File must be under ${Math.round(env.maxProjectImageBytes / (1024 * 1024))}MB.`);
      e.target.value = '';
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setExpForm((prev) => ({ ...prev, [field]: dataUrl }));
      notify('success', `${label} "${file.name}" ready. Click Add/Update Experience to save.`);
    } catch (err) {
      notify('error', err.message);
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveExp = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingExpId) {
        await portfolioService.updateItem('experience', editingExpId, expForm);
      } else {
        await portfolioService.createItem('experience', expForm);
      }
      resetExpForm();
      await onRefreshPortfolio();
      notify('success', editingExpId ? 'Experience updated.' : 'Experience added.');
    } catch (err) {
      notify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExp = async (id) => {
    const confirmed = await showConfirm('Are you sure you want to delete this experience entry?', 'Delete Experience');
    if (!confirmed) return;
    try {
      await portfolioService.deleteItem('experience', id);
      await onRefreshPortfolio();
      notify('success', 'Experience deleted.');
    } catch (err) {
      notify('error', err.message);
    }
  };

  const sections = [
    { id: 'home', label: 'Home & Hero', icon: 'fa-solid fa-house' },
    { id: 'about', label: 'About & Info Cards', icon: 'fa-solid fa-user' },
    { id: 'projects', label: `Projects (${portfolioData.projects.length})`, icon: 'fa-solid fa-folder-open' },
    { id: 'certificates', label: `Certificates (${portfolioData.certificates.length})`, icon: 'fa-solid fa-file-signature' },
    { id: 'experience', label: `Experience (${portfolioData.experience.length})`, icon: 'fa-solid fa-briefcase' },
    { id: 'contact', label: 'Contact & Footer', icon: 'fa-solid fa-address-book' }
  ];

  return (
    <section className="edit-profile-page">
      <div className="edit-profile-header flat-card">
        <div>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>Edit Profile</h1>
          <div className="admin-db-status">
            <span className={`db-dot ${portfolioData.dbConnected ? 'online' : 'offline'}`}></span>
            <span>
              {portfolioData.dbConnected ? 'Connected to DB' : 'DB Disconnected'}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" className="hero-btn btn-secondary" onClick={onBackToPortfolio}>
            <i className="fa-solid fa-arrow-left"></i> View Portfolio
          </button>
          <button type="button" className="hero-btn btn-primary" onClick={onLogout}>
            <i className="fa-solid fa-right-from-bracket"></i> Logout
          </button>
        </div>
      </div>

      {statusMsg.text && (
        <div className={`admin-alert ${statusMsg.type}`}>{statusMsg.text}</div>
      )}

      <div className="edit-profile-layout">
        <aside className="edit-profile-sidebar flat-card">
          <div className="edit-sidebar-title">SECTIONS</div>
          {sections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              title={sec.label}
              aria-label={sec.label}
              className={`edit-sidebar-btn ${activeSection === sec.id ? 'active' : ''}`}
              onClick={() => setActiveSection(sec.id)}
            >
              {sec.id === 'certificates' ? (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ flexShrink: 0 }}
                >
                  <rect x="3" y="4" width="18" height="14" rx="2" />
                  <line x1="7" y1="9" x2="13" y2="9" />
                  <line x1="7" y1="13" x2="11" y2="13" />
                  <circle cx="16.5" cy="12" r="2.5" />
                  <path d="M15.5 14.3L15 20l1.5-1 1.5 1-.5-5.7" />
                </svg>
              ) : (
                <i className={sec.icon}></i>
              )}
              <span>{sec.label}</span>
            </button>
          ))}
        </aside>

        <div className="edit-profile-content flat-card">
          {activeSection === 'home' && (
            <form onSubmit={savePersonalDetails} className="admin-form">
              <h2 className="edit-section-heading">Home &amp; Hero Section</h2>
              <div className="admin-field">
                <label>Profile Photo</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <img
                    src={personalForm.profileImage || '/profile.svg'}
                    alt="Profile Preview"
                    style={{ height: '52px', width: '52px', objectFit: 'cover', borderRadius: '50%', border: '2px solid var(--rh-red)' }}
                  />
                  <label className="hero-btn btn-secondary" style={{ cursor: 'pointer' }}>
                    <i className="fa-solid fa-camera"></i> Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleProfilePhotoUpload}
                    />
                  </label>
                  {personalForm.profileImage && (
                    <button
                      type="button"
                      className="admin-icon-btn danger"
                      onClick={() => setPersonalForm((prev) => ({ ...prev, profileImage: '' }))}
                      title="Reset to Default Avatar"
                    >
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  )}
                </div>
              </div>
              <div className="admin-grid-2">
                <div className="admin-field">
                  <label>Full Name</label>
                  <input
                    className="admin-input"
                    value={personalForm.name || ''}
                    onChange={(e) => setPersonalForm({ ...personalForm, name: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Welcome Tag</label>
                  <input
                    className="admin-input"
                    value={personalForm.welcomeTag || ''}
                    onChange={(e) => setPersonalForm({ ...personalForm, welcomeTag: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Landing Subtitle</label>
                  <input
                    className="admin-input"
                    value={personalForm.landingSubtitle || ''}
                    onChange={(e) => setPersonalForm({ ...personalForm, landingSubtitle: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Typing Roles (comma-separated)</label>
                  <input
                    className="admin-input"
                    value={(personalForm.subtitleRoles || []).join(', ')}
                    onChange={(e) =>
                      setPersonalForm({
                        ...personalForm,
                        subtitleRoles: e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                      })
                    }
                  />
                </div>
              </div>

              <div className="admin-grid-3">
                <div className="admin-field">
                  <label>Landing University</label>
                  <input
                    className="admin-input"
                    value={personalForm.landingUniversity || ''}
                    onChange={(e) => setPersonalForm({ ...personalForm, landingUniversity: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Landing Degree / Sem</label>
                  <input
                    className="admin-input"
                    value={personalForm.landingDegree || ''}
                    onChange={(e) => setPersonalForm({ ...personalForm, landingDegree: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Landing Location</label>
                  <input
                    className="admin-input"
                    value={personalForm.landingLocation || ''}
                    onChange={(e) => setPersonalForm({ ...personalForm, landingLocation: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-field">
                <label>Hero Description</label>
                <textarea
                  className="admin-input"
                  rows={4}
                  style={{ minHeight: '96px', lineHeight: 1.5 }}
                  value={personalForm.heroDesc || ''}
                  onChange={(e) => setPersonalForm({ ...personalForm, heroDesc: e.target.value })}
                />
              </div>

              <div className="admin-grid-3">
                <div className="admin-field">
                  <label>University</label>
                  <input
                    className="admin-input"
                    value={personalForm.education?.school || ''}
                    onChange={(e) =>
                      setPersonalForm({
                        ...personalForm,
                        education: { ...personalForm.education, school: e.target.value }
                      })
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>Degree</label>
                  <input
                    className="admin-input"
                    value={personalForm.education?.degree || ''}
                    onChange={(e) =>
                      setPersonalForm({
                        ...personalForm,
                        education: { ...personalForm.education, degree: e.target.value }
                      })
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>Semester / Year</label>
                  <input
                    className="admin-input"
                    value={personalForm.education?.semester || ''}
                    onChange={(e) =>
                      setPersonalForm({
                        ...personalForm,
                        education: { ...personalForm.education, semester: e.target.value }
                      })
                    }
                  />
                </div>
              </div>

              <div className="admin-grid-3">
                <div className="admin-field">
                  <label>LinkedIn URL</label>
                  <input
                    className="admin-input"
                    value={personalForm.linkedinUrl || ''}
                    onChange={(e) => setPersonalForm({ ...personalForm, linkedinUrl: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>GitHub URL</label>
                  <input
                    className="admin-input"
                    value={personalForm.githubUrl || ''}
                    onChange={(e) => setPersonalForm({ ...personalForm, githubUrl: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Upload Resume (PDF)</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <label className="hero-btn btn-secondary" style={{ cursor: 'pointer', flex: 1 }}>
                      <i className="fa-solid fa-upload"></i>{' '}
                      {uploadingResume ? 'Uploading...' : 'Upload PDF'}
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        style={{ display: 'none' }}
                        onChange={handleResumeUpload}
                        disabled={uploadingResume}
                      />
                    </label>
                    {personalForm.resumeUrl && (
                      <a
                        href={resolveApiUrl(personalForm.resumeUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="admin-icon-btn"
                        title="Preview Current Resume"
                      >
                        <i className="fa-solid fa-file-pdf"></i>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="admin-field">
                <label>Strengths (one per line)</label>
                <textarea
                  className="admin-input"
                  rows={3}
                  value={(personalForm.strengths || []).join('\n')}
                  onChange={(e) =>
                    setPersonalForm({
                      ...personalForm,
                      strengths: e.target.value.split('\n').filter((s) => s.trim() !== '')
                    })
                  }
                />
              </div>

              <button type="submit" className="hero-btn btn-primary" disabled={saving}>
                <i className="fa-solid fa-floppy-disk"></i> {saving ? 'Saving...' : 'Save Home Section'}
              </button>
            </form>
          )}

          {activeSection === 'about' && (
            <form onSubmit={savePersonalDetails} className="admin-form">
              <h2 className="edit-section-heading">About &amp; Info Cards Section</h2>

              <div className="admin-field">
                <label>About Paragraphs</label>
                <div className="admin-sublist">
                  {(personalForm.aboutParagraphs || []).map((para, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                      <textarea
                        className="admin-input"
                        rows={4}
                        style={{ minHeight: '96px', lineHeight: 1.5 }}
                        value={para}
                        onChange={(e) => {
                          const next = [...personalForm.aboutParagraphs];
                          next[idx] = e.target.value;
                          setPersonalForm({ ...personalForm, aboutParagraphs: next });
                        }}
                      />
                      <button
                        type="button"
                        className="admin-icon-btn danger"
                        onClick={() => {
                          const next = personalForm.aboutParagraphs.filter((_, i) => i !== idx);
                          setPersonalForm({ ...personalForm, aboutParagraphs: next });
                        }}
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="hero-btn btn-secondary"
                    onClick={() =>
                      setPersonalForm({
                        ...personalForm,
                        aboutParagraphs: [...(personalForm.aboutParagraphs || []), '']
                      })
                    }
                  >
                    + Add Paragraph
                  </button>
                </div>
              </div>

              <div className="admin-field">
                <label>Info Cards</label>
                <div className="admin-sublist">
                  {(personalForm.infoCards || []).map((card, idx) => (
                    <div key={idx} className="admin-inline-row">
                      <input
                        className="admin-input"
                        placeholder="Label"
                        value={card.label}
                        onChange={(e) => {
                          const next = [...personalForm.infoCards];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setPersonalForm({ ...personalForm, infoCards: next });
                        }}
                      />
                      <input
                        className="admin-input"
                        placeholder="Value"
                        value={card.value}
                        onChange={(e) => {
                          const next = [...personalForm.infoCards];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setPersonalForm({ ...personalForm, infoCards: next });
                        }}
                      />
                      <button
                        type="button"
                        className="admin-icon-btn danger"
                        onClick={() => {
                          const next = personalForm.infoCards.filter((_, i) => i !== idx);
                          setPersonalForm({ ...personalForm, infoCards: next });
                        }}
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="hero-btn btn-secondary"
                    onClick={() =>
                      setPersonalForm({
                        ...personalForm,
                        infoCards: [
                          ...(personalForm.infoCards || []),
                          { label: 'New Field', value: '', icon: 'fa-solid fa-circle-info' }
                        ]
                      })
                    }
                  >
                    + Add Info Card
                  </button>
                </div>
              </div>

              <button type="submit" className="hero-btn btn-primary" disabled={saving}>
                <i className="fa-solid fa-floppy-disk"></i> {saving ? 'Saving...' : 'Save About Section'}
              </button>
            </form>
          )}

          {activeSection === 'certificates' && (
            <div className="admin-section-split">
              <h2 className="edit-section-heading">Certifications Section</h2>
              <form onSubmit={handleSaveCert} className="admin-form admin-card-box">
                <h3>{editingCertId ? 'Edit Certificate' : 'Add New Certificate'}</h3>
                <div className="admin-grid-2">
                  <div className="admin-field">
                    <label>Certificate Name</label>
                    <input
                      className="admin-input"
                      value={certForm.name}
                      onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>Issuer</label>
                    <input
                      className="admin-input"
                      value={certForm.issuer}
                      onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>Year</label>
                    <input
                      className="admin-input"
                      value={certForm.year}
                      onChange={(e) => setCertForm({ ...certForm, year: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>PDF Path / URL</label>
                    <input
                      className="admin-input"
                      value={certForm.pdf}
                      onChange={(e) => setCertForm({ ...certForm, pdf: e.target.value })}
                      placeholder="/data/CERT.pdf"
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>FontAwesome Icon Class</label>
                    <input
                      className="admin-input"
                      value={certForm.logo}
                      onChange={(e) => setCertForm({ ...certForm, logo: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Accent Color</label>
                    <input
                      className="admin-input"
                      value={certForm.color}
                      onChange={(e) => setCertForm({ ...certForm, color: e.target.value })}
                    />
                  </div>
                </div>
                <div className="admin-field">
                  <label>Certificate Logo Image (Square)</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <label className="hero-btn btn-secondary" style={{ cursor: 'pointer' }}>
                      <i className="fa-solid fa-image"></i> Upload Logo
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleCertLogoUpload}
                      />
                    </label>
                    {certForm.logoImage && (
                      <>
                        <img
                          src={certForm.logoImage}
                          alt="Logo Preview"
                          style={{ height: '46px', width: '46px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border-color)' }}
                        />
                        <button
                          type="button"
                          className="admin-icon-btn danger"
                          onClick={() => setCertForm((prev) => ({ ...prev, logoImage: '' }))}
                          title="Remove Logo"
                        >
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div className="admin-field">
                  <label>Tags (comma-separated)</label>
                  <input
                    className="admin-input"
                    value={certForm.tags}
                    onChange={(e) => setCertForm({ ...certForm, tags: e.target.value })}
                    placeholder="React, Frontend, Hooks"
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="submit" className="hero-btn btn-primary" disabled={saving}>
                    {editingCertId ? 'Update Certificate' : '+ Add Certificate'}
                  </button>
                  {editingCertId && (
                    <button type="button" className="hero-btn btn-secondary" onClick={resetCertForm}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="admin-items-list">
                {portfolioData.certificates.map((cert) => (
                  <div key={cert._id} className="admin-item-card">
                    <div>
                      <strong>{cert.name}</strong>
                      <p>{cert.issuer} • {cert.year}</p>
                    </div>
                    <div className="admin-item-actions">
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => {
                          setEditingCertId(cert._id);
                          setCertForm({
                            name: cert.name,
                            issuer: cert.issuer,
                            year: cert.year || '2025',
                            logo: cert.logo || 'fa-solid fa-award',
                            logoImage: cert.logoImage || '',
                            color: cert.color || '#da070a',
                            pdf: cert.pdf || '',
                            tags: (cert.tags || []).join(', ')
                          });
                        }}
                      >
                        <i className="fa-solid fa-pen"></i>
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn danger"
                        onClick={() => handleDeleteCert(cert._id)}
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'projects' && (
            <div className="admin-section-split">
              <h2 className="edit-section-heading">Projects Section</h2>
              <form onSubmit={handleSaveProject} className="admin-form admin-card-box">
                <h3>{editingProjectId ? 'Edit Project' : 'Add New Project'}</h3>
                <div className="admin-grid-2">
                  <div className="admin-field">
                    <label>Project Name</label>
                    <input
                      className="admin-input"
                      value={projectForm.name}
                      onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>Icon Class</label>
                    <input
                      className="admin-input"
                      value={projectForm.icon}
                      onChange={(e) => setProjectForm({ ...projectForm, icon: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>GitHub / Repo Link</label>
                    <input
                      className="admin-input"
                      value={projectForm.link}
                      onChange={(e) => setProjectForm({ ...projectForm, link: e.target.value })}
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>Live Demo URL (optional)</label>
                    <input
                      className="admin-input"
                      value={projectForm.deployLink}
                      onChange={(e) => setProjectForm({ ...projectForm, deployLink: e.target.value })}
                    />
                  </div>
                </div>
                <div className="admin-field">
                  <label>Project Banner Image</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <label className="hero-btn btn-secondary" style={{ cursor: 'pointer' }}>
                      <i className="fa-solid fa-image"></i> Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleProjectImageUpload}
                      />
                    </label>
                    {projectForm.image && (
                      <>
                        <img
                          src={projectForm.image}
                          alt="Preview"
                          style={{ height: '42px', width: '72px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                        />
                        <button
                          type="button"
                          className="admin-icon-btn danger"
                          onClick={() => setProjectForm((prev) => ({ ...prev, image: '' }))}
                          title="Remove Image"
                        >
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div className="admin-field">
                  <label>Description</label>
                  <textarea
                    className="admin-input"
                    rows={3}
                    value={projectForm.desc}
                    onChange={(e) => setProjectForm({ ...projectForm, desc: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-field">
                  <label>Tags (comma-separated)</label>
                  <input
                    className="admin-input"
                    value={projectForm.tags}
                    onChange={(e) => setProjectForm({ ...projectForm, tags: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="submit" className="hero-btn btn-primary" disabled={saving}>
                    {editingProjectId ? 'Update Project' : '+ Add Project'}
                  </button>
                  {editingProjectId && (
                    <button type="button" className="hero-btn btn-secondary" onClick={resetProjectForm}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="admin-items-list">
                {portfolioData.projects.map((proj) => (
                  <div key={proj._id} className="admin-item-card">
                    <div>
                      <strong>{proj.name}</strong>
                      <p>{(proj.tags || []).join(', ')}</p>
                    </div>
                    <div className="admin-item-actions">
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => {
                          setEditingProjectId(proj._id);
                          setProjectForm({
                            name: proj.name,
                            desc: proj.desc,
                            icon: proj.icon || 'fa-solid fa-code',
                            image: proj.image || '',
                            tags: (proj.tags || []).join(', '),
                            link: proj.link || '',
                            deployLink: proj.deployLink || ''
                          });
                        }}
                      >
                        <i className="fa-solid fa-pen"></i>
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn danger"
                        onClick={() => handleDeleteProject(proj._id)}
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'experience' && (
            <div className="admin-section-split">
              <h2 className="edit-section-heading">Experience Section</h2>
              <form onSubmit={handleSaveExp} className="admin-form admin-card-box">
                <h3>{editingExpId ? 'Edit Experience' : 'Add Experience'}</h3>
                <div className="admin-grid-3">
                  <div className="admin-field">
                    <label>Role / Title</label>
                    <input
                      className="admin-input"
                      value={expForm.title}
                      onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>Company / Institution</label>
                    <input
                      className="admin-input"
                      value={expForm.institution}
                      onChange={(e) => setExpForm({ ...expForm, institution: e.target.value })}
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>Date Range</label>
                    <input
                      className="admin-input"
                      value={expForm.date}
                      onChange={(e) => setExpForm({ ...expForm, date: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="admin-field">
                  <label>Description</label>
                  <textarea
                    className="admin-input"
                    rows={3}
                    value={expForm.desc}
                    onChange={(e) => setExpForm({ ...expForm, desc: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-grid-2">
                  <div className="admin-field">
                    <label>Offer Letter (URL or PDF/Image)</label>
                    <input
                      className="admin-input"
                      placeholder="https://... or upload below"
                      value={expForm.offerLetterUrl.startsWith('data:') ? 'Uploaded file ready' : expForm.offerLetterUrl}
                      onChange={(e) => setExpForm({ ...expForm, offerLetterUrl: e.target.value })}
                      readOnly={expForm.offerLetterUrl.startsWith('data:')}
                    />
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                      <label className="hero-btn btn-secondary" style={{ cursor: 'pointer', padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}>
                        <i className="fa-solid fa-upload"></i> Upload Offer Letter
                        <input
                          type="file"
                          accept="application/pdf,image/*"
                          style={{ display: 'none' }}
                          onChange={(e) => handleExpProofUpload(e, 'offerLetterUrl', 'Offer Letter')}
                        />
                      </label>
                      {expForm.offerLetterUrl && (
                        <button
                          type="button"
                          className="hero-btn btn-secondary"
                          style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                          onClick={() => setExpForm({ ...expForm, offerLetterUrl: '' })}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="admin-field">
                    <label>Completion Certificate (URL or PDF/Image)</label>
                    <input
                      className="admin-input"
                      placeholder="https://... or upload below"
                      value={expForm.completionCertUrl.startsWith('data:') ? 'Uploaded file ready' : expForm.completionCertUrl}
                      onChange={(e) => setExpForm({ ...expForm, completionCertUrl: e.target.value })}
                      readOnly={expForm.completionCertUrl.startsWith('data:')}
                    />
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                      <label className="hero-btn btn-secondary" style={{ cursor: 'pointer', padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}>
                        <i className="fa-solid fa-upload"></i> Upload Certificate
                        <input
                          type="file"
                          accept="application/pdf,image/*"
                          style={{ display: 'none' }}
                          onChange={(e) => handleExpProofUpload(e, 'completionCertUrl', 'Completion Certificate')}
                        />
                      </label>
                      {expForm.completionCertUrl && (
                        <button
                          type="button"
                          className="hero-btn btn-secondary"
                          style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                          onClick={() => setExpForm({ ...expForm, completionCertUrl: '' })}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="submit" className="hero-btn btn-primary" disabled={saving}>
                    {editingExpId ? 'Update Experience' : '+ Add Experience'}
                  </button>
                  {editingExpId && (
                    <button type="button" className="hero-btn btn-secondary" onClick={resetExpForm}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="admin-items-list">
                {portfolioData.experience.map((exp) => (
                  <div key={exp._id} className="admin-item-card">
                    <div>
                      <strong>{exp.title}</strong>
                      <p>{exp.institution} • {exp.date}</p>
                    </div>
                    <div className="admin-item-actions">
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => {
                          setEditingExpId(exp._id);
                          setExpForm({
                            title: exp.title,
                            institution: exp.institution,
                            date: exp.date,
                            desc: exp.desc,
                            offerLetterUrl: exp.offerLetterUrl || '',
                            completionCertUrl: exp.completionCertUrl || ''
                          });
                        }}
                      >
                        <i className="fa-solid fa-pen"></i>
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn danger"
                        onClick={() => handleDeleteExp(exp._id)}
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'contact' && (
            <form onSubmit={savePersonalDetails} className="admin-form">
              <h2 className="edit-section-heading">Contact &amp; Footer Section</h2>
              <div className="admin-grid-2">
                <div className="admin-field">
                  <label>Footer Email</label>
                  <input
                    className="admin-input"
                    value={personalForm.footerEmail || ''}
                    onChange={(e) => setPersonalForm({ ...personalForm, footerEmail: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Footer Copyright Text</label>
                  <input
                    className="admin-input"
                    value={personalForm.footerText || ''}
                    onChange={(e) => setPersonalForm({ ...personalForm, footerText: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-field">
                <label>Social Links</label>
                <div className="admin-sublist">
                  {(personalForm.socials || []).map((soc, idx) => (
                    <div key={idx} className="admin-inline-row">
                      <input
                        className="admin-input"
                        placeholder="Platform Name"
                        value={soc.name}
                        onChange={(e) => {
                          const next = [...personalForm.socials];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setPersonalForm({ ...personalForm, socials: next });
                        }}
                      />
                      <input
                        className="admin-input"
                        placeholder="URL or mailto:"
                        value={soc.link}
                        onChange={(e) => {
                          const next = [...personalForm.socials];
                          next[idx] = { ...next[idx], link: e.target.value };
                          setPersonalForm({ ...personalForm, socials: next });
                        }}
                      />
                      <button
                        type="button"
                        className="admin-icon-btn danger"
                        onClick={() => {
                          const next = personalForm.socials.filter((_, i) => i !== idx);
                          setPersonalForm({ ...personalForm, socials: next });
                        }}
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="hero-btn btn-secondary"
                    onClick={() =>
                      setPersonalForm({
                        ...personalForm,
                        socials: [
                          ...(personalForm.socials || []),
                          { name: 'New Link', icon: 'fa-solid fa-link', link: 'https://', color: '#da070a' }
                        ]
                      })
                    }
                  >
                    + Add Social Link
                  </button>
                </div>
              </div>

              <button type="submit" className="hero-btn btn-primary" disabled={saving}>
                <i className="fa-solid fa-floppy-disk"></i> {saving ? 'Saving...' : 'Save Contact & Footer'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default EditProfilePage;
