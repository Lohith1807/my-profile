import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock.js';

const ImageLightbox = ({ src, alt = 'Preview', onClose }) => {
  const [zoom, setZoom] = useState(1);

  useBodyScrollLock(Boolean(src));

  useEffect(() => {
    if (!src) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [src, onClose]);

  if (!src) return null;

  return createPortal(
    <div className="ck-lightbox-overlay" onClick={onClose}>
      <div className="ck-lightbox-toolbar" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="admin-icon-btn"
          onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
          aria-label="Zoom out"
          title="Zoom out"
        >
          <i className="fa-solid fa-minus"></i>
        </button>
        <span className="ck-lightbox-zoom-label">{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          className="admin-icon-btn"
          onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
          aria-label="Zoom in"
          title="Zoom in"
        >
          <i className="fa-solid fa-plus"></i>
        </button>
        <button
          type="button"
          className="admin-icon-btn"
          onClick={() => setZoom(1)}
          aria-label="Reset zoom"
          title="Reset zoom"
        >
          <i className="fa-solid fa-rotate-left"></i>
        </button>
        <button
          type="button"
          className="admin-icon-btn danger"
          onClick={onClose}
          aria-label="Close image preview"
          title="Close"
        >
          <i className="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div className="ck-lightbox-viewport" onClick={(e) => e.stopPropagation()}>
        <img
          src={src}
          alt={alt}
          className="ck-lightbox-img"
          style={{ transform: `scale(${zoom})` }}
        />
      </div>
    </div>,
    document.body
  );
};

export default ImageLightbox;
