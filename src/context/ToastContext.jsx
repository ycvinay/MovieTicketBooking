import { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import './Toast.css';

const ToastContext = createContext(null);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within ToastProvider');
    }
    return context;
};

const Toast = ({ toast, onClose }) => {
    const icons = {
        success: <CheckCircle size={20} />,
        error: <AlertCircle size={20} />,
        warning: <AlertTriangle size={20} />,
        info: <Info size={20} />
    };

    return (
        <div className={`toast toast-${toast.type} animate-slideInRight`}>
            <div className="toast-icon">
                {icons[toast.type]}
            </div>
            <div className="toast-content">
                {toast.title && <strong className="toast-title">{toast.title}</strong>}
                <p className="toast-message">{toast.message}</p>
            </div>
            <button className="toast-close" onClick={() => onClose(toast.id)}>
                <X size={16} />
            </button>
        </div>
    );
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((options) => {
        const id = Date.now().toString();
        const toast = {
            id,
            type: 'info',
            duration: 4000,
            ...options
        };

        setToasts(prev => [...prev, toast]);

        if (toast.duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, toast.duration);
        }

        return id;
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const success = useCallback((message, title = '') => {
        return addToast({ type: 'success', message, title });
    }, [addToast]);

    const error = useCallback((message, title = 'Error') => {
        return addToast({ type: 'error', message, title });
    }, [addToast]);

    const warning = useCallback((message, title = '') => {
        return addToast({ type: 'warning', message, title });
    }, [addToast]);

    const info = useCallback((message, title = '') => {
        return addToast({ type: 'info', message, title });
    }, [addToast]);

    return (
        <ToastContext.Provider value={{ addToast, removeToast, success, error, warning, info }}>
            {children}
            <div className="toast-container">
                {toasts.map(toast => (
                    <Toast key={toast.id} toast={toast} onClose={removeToast} />
                ))}
            </div>
        </ToastContext.Provider>
    );
};

export default ToastContext;
