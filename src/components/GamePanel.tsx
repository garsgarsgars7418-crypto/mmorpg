import { useEffect } from 'react';

interface PanelMeta {
  id: string;
  panel: string;
  label: string;
  emoji: string;
  description: string;
}

interface GamePanelProps {
  meta: PanelMeta;
  onClose: () => void;
  children: React.ReactNode;
}

export function GamePanel({ meta, onClose, children }: GamePanelProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const panelColors: Record<string, { header: string; border: string; glow: string }> = {
    shop:       { header: '#78350f', border: '#d97706', glow: 'rgba(217,119,6,0.3)' },
    blacksmith: { header: '#7c2d12', border: '#ea580c', glow: 'rgba(234,88,12,0.3)' },
    hunting:    { header: '#14532d', border: '#16a34a', glow: 'rgba(22,163,74,0.3)' },
    quests:     { header: '#1e3a5f', border: '#2563eb', glow: 'rgba(37,99,235,0.3)' },
    inventory:  { header: '#4c1d95', border: '#7c3aed', glow: 'rgba(124,58,237,0.3)' },
    equipment:  { header: '#1e3a5f', border: '#3b82f6', glow: 'rgba(59,130,246,0.3)' },
  };

  const colors = panelColors[meta.id] ?? { header: '#292524', border: '#57534e', glow: 'rgba(0,0,0,0.2)' };

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 600, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(3px)' }} />
      <div style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 700,
        width: 'min(96vw, 880px)', maxHeight: '86vh',
        display: 'flex', flexDirection: 'column',
        background: '#1c1917',
        border: `3px solid ${colors.border}`,
        borderRadius: 4,
        boxShadow: `0 0 60px ${colors.glow}, 0 0 0 1px rgba(0,0,0,0.5), 4px 4px 0 rgba(0,0,0,0.6)`,
        fontFamily: 'monospace',
        overflow: 'hidden',
        animation: 'panelIn 0.12s ease-out forwards',
      }}>
        {/* Header */}
        <div style={{ background: colors.header, borderBottom: `2px solid ${colors.border}`, padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>{meta.emoji}</span>
            <div>
              <div style={{ color: '#fef3c7', fontWeight: 'bold', fontSize: 13, letterSpacing: '0.08em' }}>{meta.label.toUpperCase()}</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10 }}>{meta.description}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(0,0,0,0.35)', border: '2px solid rgba(255,255,255,0.2)', borderRadius: 3, width: 28, height: 28, color: '#e7e5e4', cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace' }}>
            ✕
          </button>
        </div>
        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 14, scrollbarWidth: 'thin', scrollbarColor: '#57534e #1c1917' }}>
          {children}
        </div>
        {/* Footer */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '5px 14px', color: 'rgba(255,255,255,0.25)', fontSize: 10, textAlign: 'center', flexShrink: 0 }}>
          ESC or click outside to close
        </div>
      </div>
    </>
  );
}
