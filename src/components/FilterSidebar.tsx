import React from 'react';
import { Filter, X } from 'lucide-react';
import { FilterState } from '../types';

interface FilterSidebarProps {
  filters: FilterState;
  options: {
    paises: string[];
    canales: string[];
    vendedores: string[];
    productos: string[];
    formasDePago: string[];
  };
  onChange: (newFilters: FilterState) => void;
  onReset: () => void;
  onClose?: () => void;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({ filters, options, onChange, onReset, onClose }) => {
  const handleMultiSelect = (key: keyof FilterState, value: string) => {
    const current = filters[key] as (string | string[]);
    if (Array.isArray(current)) {
      const updated = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      onChange({ ...filters, [key]: updated });
    }
  };

  const FilterSection = ({ title, items, filterKey }: { title: string, items: string[], filterKey: keyof FilterState }) => (
    <div className="mb-6">
      <h4 className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider mb-3">{title}</h4>
      <div className="flex flex-wrap gap-2">
        {items.map(item => {
          const isSelected = Array.isArray(filters[filterKey]) && (filters[filterKey] as string[]).includes(item);
          return (
            <button
              key={item}
              onClick={() => handleMultiSelect(filterKey, item)}
              className={`
                px-3 py-1.5 rounded-full text-[11px] font-medium transition-all duration-200
                ${isSelected
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'bg-card/50 text-text-secondary hover:bg-card hover:text-text-primary border border-border'
                }
              `}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="w-full flex flex-col h-full overflow-hidden bg-sidebar border-l border-border">
      <div className="p-6 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-text-primary">
          <Filter size={18} className="text-primary" />
          <span>Filtros Avanzados</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={onReset}
            className="text-xs text-primary hover:text-primary/80 font-medium transition-colors"
          >
            Limpiar
          </button>
          {onClose && (
            <button 
              onClick={onClose}
              className="p-1 hover:bg-card rounded-lg transition-colors text-text-secondary"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-border">
        <div className="mb-6">
          <h4 className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider mb-3">Rango de Fechas</h4>
          <div className="grid grid-cols-1 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] text-text-secondary ml-1">Desde</label>
              <input
                type="date"
                value={filters.fechaInicio}
                onChange={(e) => onChange({ ...filters, fechaInicio: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-card/50 border border-border text-sm text-text-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-text-secondary ml-1">Hasta</label>
              <input
                type="date"
                value={filters.fechaFin}
                onChange={(e) => onChange({ ...filters, fechaFin: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-card/50 border border-border text-sm text-text-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              />
            </div>
          </div>
        </div>

        <FilterSection title="Países" items={options.paises} filterKey="paises" />
        <FilterSection title="Canales" items={options.canales} filterKey="canales" />
        <FilterSection title="Vendedores" items={options.vendedores} filterKey="vendedores" />
        <FilterSection title="Productos" items={options.productos} filterKey="productos" />
        <FilterSection title="Formas de Pago" items={options.formasDePago} filterKey="formasDePago" />
      </div>
    </div>
  );
};
