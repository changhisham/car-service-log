import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { IconButton } from './Button';
import { SwipeToDelete } from './SwipeToDelete';

const compare = (a, b) => (typeof a === 'string' ? a.localeCompare(b) : (a || 0) - (b || 0));

// One table for every log. Wide screens get a real <table>; phones get one
// tappable line per row (`compact`), since columns this dense don't survive
// 375px. `sort` on a column makes its header a sort button; `groupBy` adds
// month headings and turns sorting off.
//
// columns: [{ key, header, render, sort?, right?, nowrap? }]
// compact: (row) => ({ icon?, title, meta, amount, aside })
// groupBy: (row) => ({ key, label, aside })
export function DataTable({ caption, columns, rows, compact, groupBy, defaultSort = 'date', noun, onEdit, onDelete }) {
  const isPhone = useMediaQuery('(max-width: 719px)');
  const [sort, setSort] = useState({ key: defaultSort, desc: true });

  const sorted = useMemo(() => {
    const by = columns.find(c => c.key === sort.key)?.sort;
    if (groupBy || !by) return rows;
    return [...rows].sort((a, b) => compare(by(a), by(b)) * (sort.desc ? -1 : 1));
  }, [rows, columns, sort, groupBy]);

  // Interleave group headings with their rows.
  let last = null;
  const lines = sorted.flatMap(row => {
    const group = groupBy?.(row);
    if (!group || group.key === last) return [{ row }];
    last = group.key;
    return [{ group }, { row }];
  });

  if (isPhone) {
    return (
      <ul className="rows" aria-label={caption}>
        {lines.map(({ group, row }) => {
          if (group) return <li className="group num" key={`g-${group.key}`}><span>{group.label}</span><span>{group.aside}</span></li>;
          const c = compact(row);
          return (
            <li key={row.id}>
              <SwipeToDelete onDelete={() => onDelete(row)}>
                <button type="button" className={`row ${c.icon ? 'has-icon' : ''}`} onClick={() => onEdit(row)}>
                  {c.icon}<span className="row-title">{c.title}</span><span className="row-amount">{c.amount}</span>
                  <span className="row-meta">{c.meta}</span><span className="row-aside">{c.aside}</span>
                </button>
              </SwipeToDelete>
            </li>
          );
        })}
      </ul>
    );
  }

  const cls = (c) => `${c.right ? 'right' : ''} ${c.nowrap ? 'nowrap' : ''}`;
  return (
    <div className="table-wrap">
      <table className="table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map(c => {
              const active = !groupBy && sort.key === c.key;
              const Arrow = active && !sort.desc ? ArrowUp : ArrowDown;
              return (
                <th key={c.key} scope="col" className={cls(c)} aria-sort={active ? (sort.desc ? 'descending' : 'ascending') : undefined}>
                  {c.sort && !groupBy
                    ? <button type="button" className={`sort ${active ? 'active' : ''}`} onClick={() => setSort({ key: c.key, desc: active ? !sort.desc : true })}>{c.header}<Arrow size={13} aria-hidden="true" /></button>
                    : c.header}
                </th>
              );
            })}
            <th className="actions"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {lines.map(({ group, row }) => group ? (
            <tr className="group" key={`g-${group.key}`}>
              <th scope="rowgroup" colSpan={columns.length - 1}>{group.label}</th><th className="right">{group.aside}</th><th />
            </tr>
          ) : (
            <tr key={row.id}>
              {columns.map(c => <td key={c.key} className={cls(c)}>{c.render(row)}</td>)}
              <td className="actions">
                <IconButton icon={Pencil} label={`Edit ${noun}`} onClick={() => onEdit(row)} />
                <IconButton icon={Trash2} danger label={`Delete ${noun}`} onClick={() => onDelete(row)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
