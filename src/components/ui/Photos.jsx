import React, { useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Loader2, Plus, X } from 'lucide-react';
import { compressImage } from '../../utils/image';
import { Dialog } from './Dialog';
import { IconButton } from './Button';

// Hidden file input plus compression, shared by every place that takes photos.
export function usePhotoUpload(onPhotos, multiple = true) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const pick = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setBusy(true); setError(null);
    try { onPhotos(await Promise.all(files.map(f => compressImage(f)))); }
    catch { setError('That photo couldn’t be read. Try a JPG or PNG.'); }
    finally { setBusy(false); }
  };
  return { open: () => ref.current.click(), busy, error, input: <input ref={ref} type="file" accept="image/*" multiple={multiple} hidden onChange={pick} /> };
}

const Remove = ({ onClick }) => <button type="button" className="photo-remove" aria-label="Remove photo" onClick={onClick}><X size={14} /></button>;

export function PhotoField({ label, photos, onChange, single }) {
  const list = photos || [];
  const { open, busy, error, input } = usePhotoUpload(added => onChange(single ? added.slice(0, 1) : [...list, ...added]), !single);
  const size = `photo ${single ? 'wide' : ''}`;
  return (
    <div className="field full">
      <span className="field-label">{label}</span>
      {input}
      <div className="photos">
        {list.map((src, i) => (
          <div className={size} key={i}><img src={src} alt={`${label} ${i + 1}`} /><Remove onClick={() => onChange(list.filter((_, n) => n !== i))} /></div>
        ))}
        {!(single && list.length) && (
          <div className={size}>
            <button type="button" className="photo-add" onClick={open} disabled={busy}>
              {busy ? <Loader2 size={18} className="spin" /> : single ? <Camera size={18} /> : <Plus size={18} />}
              {busy ? 'Adding' : single ? 'Add photo' : 'Add'}
            </button>
          </div>
        )}
      </div>
      {error && <div className="field-error" role="alert">{error}</div>}
    </div>
  );
}

export function PhotoStrip({ photos, title }) {
  const [index, setIndex] = useState(null);
  const step = (d) => setIndex(i => (i + d + photos.length) % photos.length);
  return (
    <>
      <div className="photos">
        {photos.map((src, i) => (
          <div className="photo" key={i}><button type="button" onClick={() => setIndex(i)} aria-label={`Open photo ${i + 1} of ${photos.length}`}><img src={src} alt="" /></button></div>
        ))}
      </div>
      {index !== null && <PhotoViewer {...{ photos, title, index, step }} onClose={() => setIndex(null)} />}
    </>
  );
}

export function PhotoViewer({ photos, title, index, step, onClose }) {
  return (
    <Dialog title={title} size="wide viewer" onClose={onClose}>
      <div className="dialog-body">
        <img src={photos[index]} alt={`${title}, photo ${index + 1}`} />
        {photos.length > 1 && (
          <div className="viewer-nav">
            <IconButton icon={ChevronLeft} label="Previous photo" onClick={() => step(-1)} />
            <span className="muted">{index + 1} of {photos.length}</span>
            <IconButton icon={ChevronRight} label="Next photo" onClick={() => step(1)} />
          </div>
        )}
      </div>
    </Dialog>
  );
}
