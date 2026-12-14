import React from 'react';

export const LandingSkeleton = () => (
  <div id="landing-overlay" aria-label="Loading portfolio">
    <div className="ck-skeleton-circle" />
    <div className="ck-skeleton-landing">
      <div className="ck-skeleton-line ck-skeleton-hero-title" />
      <div className="ck-skeleton-line ck-skeleton-hero-sub" />
      <div className="ck-skeleton-meta-row">
        <div className="ck-skeleton-line ck-skeleton-pill" />
        <div className="ck-skeleton-line ck-skeleton-pill" />
        <div className="ck-skeleton-line ck-skeleton-pill" />
      </div>
      <div className="ck-skeleton-line ck-skeleton-btn" />
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="ck-skeleton-grid" aria-label="Loading portfolio">
    {[1, 2, 3].map((n) => (
      <div key={n} className="flat-card ck-skeleton-card">
        <div className="ck-skeleton-line ck-skeleton-title" />
        <div className="ck-skeleton-line" />
        <div className="ck-skeleton-line ck-skeleton-short" />
      </div>
    ))}
  </div>
);

export const DetailSkeleton = () => (
  <div className="flat-card ck-skeleton-card" aria-label="Loading details">
    <div className="ck-skeleton-line ck-skeleton-title" />
    <div className="ck-skeleton-line" />
    <div className="ck-skeleton-line" />
    <div className="ck-skeleton-line ck-skeleton-short" />
  </div>
);
