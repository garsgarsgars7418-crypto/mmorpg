import { useEffect } from 'react';

interface ToastProps {
  message: string;
  ok: boolean;
  onClose: () => void;
}

export function Toast({ message, ok, onClose }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onClose, 2800);
    return () => clearTimeout(t);
  }, [message, onClose]);

  return (
    <div style={{
      position: 'fixed',
      bottom: 32,
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 900,
      animation: 'panelIn 0.15s ease-out',
    }}>
      <div style={{
        padding: '10px 20px',
        borderRadius: 4,
        border: `2px solid ${ok ? '#16a34a' : '#dc2626'}`,
        background: ok ? 'rgba(5,46,22,0.95)' : 'rgba(69,10,10,0.95)',
        color: ok ? '#86efac' : '#fca5a5',
        fontFamily: 'monospace',
        fontSize: 13,
        fontWeight: 'bold',
        boxShadow: `3px 3px 0 rgba(0,0,0,0.6), 0 0 20px ${ok ? 'rgba(22,163,74,0.3)' : 'rgba(220,38,38,0.3)'}`,
        backdropFilter: 'blur(4px)',
        whiteSpace: 'nowrap',
      }}>
        {ok ? '✓' : '✗'} {message}
      </div>
    </div>
  );
}
