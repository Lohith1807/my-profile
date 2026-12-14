import React, { useState, useRef, useEffect } from 'react';

const CustomSelect = ({ value, options = [], onChange, placeholder = 'Select...' }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const current = options.find((opt) => opt.value === value);

  return (
    <div className="ck-select" ref={wrapRef}>
      <button
        type="button"
        className="admin-input ck-select-trigger"
        onClick={() => setOpen((o) => !o)}
      >
        <span>{current ? current.label : placeholder}</span>
        <i className={`fa-solid fa-chevron-down ${open ? 'open' : ''}`}></i>
      </button>
      {open && (
        <div className="ck-select-menu">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`ck-select-option ${opt.value === value ? 'active' : ''}`}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomSelect;
