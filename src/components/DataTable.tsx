import React from 'react';
import { SalesData } from '../types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { formatCOP } from '../lib/utils';
import { Download, RefreshCw, MoreHorizontal } from 'lucide-react';

interface DataTableProps {
  data: SalesData[];
}

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
  return (
    <div className="glass-card overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold tracking-tight">Historial de Transacciones</h3>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 text-xs font-medium text-text-secondary hover:text-white transition-colors">
            <Download size={14} />
            Descargar
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/20 text-xs font-medium text-primary hover:bg-primary/30 transition-colors">
            <RefreshCw size={14} />
            Reemitir
          </button>
          <button className="text-text-secondary hover:text-white transition-colors">
            <MoreHorizontal size={18} />
          </button>
        </div>
      </div>
      <div className="overflow-x-auto max-h-[500px] scrollbar-thin scrollbar-thumb-zinc-800">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border">
              <th className="px-6 py-4 text-[11px] font-semibold text-text-secondary uppercase tracking-wider">Nombre del Producto</th>
              <th className="px-6 py-4 text-[11px] font-semibold text-text-secondary uppercase tracking-wider text-right">Monto de la orden</th>
              <th className="px-6 py-4 text-[11px] font-semibold text-text-secondary uppercase tracking-wider">Fecha</th>
              <th className="px-6 py-4 text-[11px] font-semibold text-text-secondary uppercase tracking-wider">Estado</th>
              <th className="px-6 py-4 text-[11px] font-semibold text-text-secondary uppercase tracking-wider">Ejecutado por</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((row, idx) => (
              <tr key={idx} className="hover:bg-white/[0.02] transition-colors duration-150 group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-primary font-bold text-xs">
                      {row.producto.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{row.producto}</p>
                      <p className="text-[11px] text-text-secondary">{row.cliente}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-medium text-white text-right">
                  {formatCOP(row.ventas)}
                </td>
                <td className="px-6 py-4 text-sm text-text-secondary">
                  {format(row.fecha, 'MMM dd, yyyy', { locale: es })}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-xs font-medium text-emerald-500">Éxito</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] text-zinc-400 border border-border">
                      {row.vendedor.split(' ').map(n => n[0]).join('')}
                    </div>
                    <span className="text-xs text-text-secondary">{row.vendedor}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
