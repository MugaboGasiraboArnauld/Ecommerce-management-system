import { useState, useRef, useEffect } from 'react';

function SearchableSelect({ options, value, onChange, placeholder, labelKey, valueKey }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef(null);

  const label = value
    ? options.find((o) => (valueKey ? o[valueKey] : o._id || o) === value)?.[labelKey || 'name'] || ''
    : '';

  const filtered = options.filter((o) =>
    (o[labelKey || 'name'] || '').toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative', width: '100%' }}>
      <div
        onClick={() => setOpen(!open)}
        className="input-field"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', paddingRight: 8, userSelect: 'none' }}
      >
        <span style={{ color: value ? 'var(--text)' : 'var(--text2)', fontSize: '0.85rem' }}>
          {value ? label : placeholder || 'Select...'}
        </span>
        <span style={{ fontSize: '0.6rem', color: 'var(--text2)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▼</span>
      </div>
      {open && (
        <div
          style={{
            position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50,
            background: 'var(--bg)', border: '1px solid var(--border)',
            borderRadius: 12, marginTop: 4, maxHeight: 200, overflow: 'auto',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          }}
        >
          <input
            autoFocus
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="input-field"
            style={{ border: 'none', borderBottom: '1px solid var(--border)', borderRadius: '12px 12px 0 0', position: 'sticky', top: 0 }}
            onClick={(e) => e.stopPropagation()}
          />
          {filtered.length === 0 ? (
            <div style={{ padding: '8px 12px', color: 'var(--text2)', fontSize: '0.8rem' }}>No results</div>
          ) : (
            filtered.map((o) => {
              const val = valueKey ? o[valueKey] : o._id || o;
              const lbl = o[labelKey || 'name'] || val;
              return (
                <div
                  key={val}
                  onClick={() => { onChange(val); setOpen(false); setSearch(''); }}
                  style={{
                    padding: '6px 12px', cursor: 'pointer', fontSize: '0.85rem',
                    color: val === value ? 'var(--primary)' : 'var(--text)',
                    background: val === value ? 'var(--primary-light)' : 'transparent',
                  }}
                  onMouseEnter={(e) => { if (val !== value) e.target.style.background = 'var(--bg2)'; }}
                  onMouseLeave={(e) => { if (val !== value) e.target.style.background = 'transparent'; }}
                >
                  {lbl}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

export default SearchableSelect;
