import React, { createContext, useState, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock.js';

export const DialogContext = createContext(null);

export const DialogProvider = ({ children }) => {
  const [dialog, setDialog] = useState(null);
  const resolverRef = useRef(null);

  useBodyScrollLock(Boolean(dialog));

  const closeWith = useCallback((result) => {
    setDialog(null);
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  }, []);

  const showAlert = useCallback((message, title = 'Notice') => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setDialog({ mode: 'alert', title, message });
    });
  }, []);

  const showConfirm = useCallback((message, title = 'Confirm Action') => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setDialog({ mode: 'confirm', title, message });
    });
  }, []);

  return (
    <DialogContext.Provider value={{ showAlert, showConfirm }}>
      {children}
      {dialog && createPortal(
        <div className="admin-modal-overlay" onClick={() => closeWith(false)}>
          <div className="ck-dialog-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="ck-dialog-title">{dialog.title}</h3>
            <p className="ck-dialog-message">{dialog.message}</p>
            <div className="ck-dialog-actions">
              {dialog.mode === 'confirm' && (
                <button
                  type="button"
                  className="hero-btn btn-secondary"
                  onClick={() => closeWith(false)}
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                className="hero-btn btn-primary"
                onClick={() => closeWith(true)}
              >
                {dialog.mode === 'confirm' ? 'Confirm' : 'OK'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </DialogContext.Provider>
  );
};
