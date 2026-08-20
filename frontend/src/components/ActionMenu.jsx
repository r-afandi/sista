import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, Eye, Edit3, Trash2 } from 'lucide-react';

export default function ActionMenu({ 
  onDetail, 
  onEdit, 
  onDelete, 
  customActions = [],
  align = 'right'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAction = (actionFn) => {
    setIsOpen(false);
    if (actionFn) actionFn();
  };

  return (
    <div 
      className="relative inline-block text-left" 
      ref={menuRef}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-all cursor-pointer focus:outline-none"
        title="Opsi Aksi"
      >
        <MoreVertical className="w-4 h-4 text-slate-600" />
      </button>

      {isOpen && (
        <div 
          className={`absolute ${align === 'right' ? 'right-0' : 'left-0'} bottom-full mb-1 sm:top-full sm:bottom-auto sm:mt-1 w-36 sm:w-40 bg-white rounded-xl shadow-xl border border-slate-200/90 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100`}
        >
          {onDetail && (
            <button
              onClick={() => handleAction(onDetail)}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors cursor-pointer text-left"
            >
              <Eye className="w-3.5 h-3.5 text-emerald-600" />
              <span>Detail</span>
            </button>
          )}

          {onEdit && (
            <button
              onClick={() => handleAction(onEdit)}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-800 transition-colors cursor-pointer text-left"
            >
              <Edit3 className="w-3.5 h-3.5 text-blue-600" />
              <span>Edit</span>
            </button>
          )}

          {customActions.map((act, idx) => {
            const Icon = act.icon;
            return (
              <button
                key={idx}
                onClick={() => handleAction(act.onClick)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer text-left ${act.className || 'text-slate-700'}`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                <span>{act.label}</span>
              </button>
            );
          })}

          {onDelete && (
            <>
              {(onDetail || onEdit || customActions.length > 0) && (
                <div className="my-1 border-t border-slate-100" />
              )}
              <button
                onClick={() => handleAction(onDelete)}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span>Hapus</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
