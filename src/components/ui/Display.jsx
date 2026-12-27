import React from 'react';
import { IconTile } from './Icons';

export const Plate = ({ children, className = '' }) => <span className={`plate ${className}`}>{children}</span>;

export const Status = ({ tone = 'neutral', children }) => <span className={`status ${tone}`}>{children}</span>;

export const Pill = ({ tone = 'neutral', children }) => <span className={`pill ${tone}`}>{children}</span>;

export function PageHeader({ icon, title, children, actions }) {
  return (
    <header className="page-head">
      <div className="page-title">{icon && <IconTile icon={icon} tone="ok" />}<div><h1>{title}</h1>{children && <p>{children}</p>}</div></div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

export function Section({ icon: Icon, count, title, note, action, className = '', children, ...rest }) {
  return (
    <section className={`section panel ${className}`} {...rest}>
      <div className="section-head">
        <div><h2>{Icon && <Icon size={18} aria-hidden="true" />}{title}{count > 0 && <span className="badge">{count}</span>}</h2>{note && <p>{note}</p>}</div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({ art, title, children, action, inline }) {
  return (
    <div className={`empty ${inline ? 'inline' : ''}`}>
      {art}
      {title && <h3>{title}</h3>}
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function Notice({ tone = '', children, action }) {
  return <div className={`notice ${tone}`} role={tone === 'bad' ? 'alert' : 'status'}><span>{children}</span>{action}</div>;
}

export function Toast({ message, action, onAction }) {
  return <div className="toast" role="status">{message}{action && <button type="button" onClick={onAction}>{action}</button>}</div>;
}

const Bone = ({ w, h, mt = 0 }) => <div className="skeleton" style={{ width: w, height: h, marginTop: mt }} />;

// Follows the shape of Overview, the screen that replaces it.
export function LoadingScreen() {
  return (
    <div aria-busy="true" aria-label="Loading your garage">
      <div className="topbar" />
      <div className="page">
        <Bone w={260} h={30} /><Bone w={180} h={16} mt={10} />
        <Bone w="100%" h={74} mt={28} /><Bone w="100%" h={150} mt={36} />
        {[0, 1, 2, 3].map(i => <Bone key={i} w="100%" h={34} mt={i ? 10 : 36} />)}
      </div>
    </div>
  );
}
