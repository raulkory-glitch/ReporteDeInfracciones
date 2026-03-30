import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { Upload, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { SalesData } from '../types';
import { parse, isValid } from 'date-fns';

interface FileUploadProps {
  onDataLoaded: (data: SalesData[]) => void;
  onError: (error: string) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded, onError }) => {
  const processData = (rawData: any[]) => {
    try {
      const processed: SalesData[] = rawData
        .filter(row => {
          // Check if row has at least some data
          return Object.values(row).some(v => v !== null && v !== undefined && v !== '');
        })
        .map((row) => {
          const getVal = (keys: string[]) => {
            const key = keys.find(k => {
              const rowKey = Object.keys(row).find(rk => rk.trim().toLowerCase() === k.toLowerCase());
              return rowKey !== undefined;
            });
            if (!key) return null;
            const actualKey = Object.keys(row).find(rk => rk.trim().toLowerCase() === key.toLowerCase());
            return actualKey ? row[actualKey] : null;
          };

          const parseNum = (val: any) => {
            if (typeof val === 'number') return val;
            if (typeof val === 'string') {
              // Remove spaces and currency symbols
              let cleaned = val.replace(/[^0-9.,-]/g, '');
              // Handle Spanish/European format: 1.234,56 -> 1234.56
              // If there's a comma and it's near the end, it's likely a decimal
              if (cleaned.includes(',') && !cleaned.includes('.')) {
                cleaned = cleaned.replace(',', '.');
              } else if (cleaned.includes(',') && cleaned.includes('.')) {
                if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
                  cleaned = cleaned.replace(/\./g, '').replace(',', '.');
                } else {
                  cleaned = cleaned.replace(/,/g, '');
                }
              }
              return parseFloat(cleaned) || 0;
            }
            return 0;
          };

          const fechaRaw = getVal(['Fecha', 'Date', 'FECHA']);
          let fecha: Date;

          if (fechaRaw instanceof Date) {
            fecha = fechaRaw;
          } else if (typeof fechaRaw === 'number') {
            // Excel serial date
            fecha = new Date((fechaRaw - 25569) * 86400 * 1000);
          } else if (typeof fechaRaw === 'string') {
            const formats = ['dd/MM/yyyy', 'MM/dd/yyyy', 'yyyy-MM-dd', 'dd-MM-yyyy', 'd/M/yyyy'];
            let parsedDate = new Date(fechaRaw);
            
            if (!isValid(parsedDate)) {
              for (const f of formats) {
                const p = parse(fechaRaw, f, new Date());
                if (isValid(p)) {
                  parsedDate = p;
                  break;
                }
              }
            }
            fecha = parsedDate;
          } else {
            fecha = new Date();
          }

          return {
            cliente: String(getVal(['Cliente', 'Customer', 'CLIENTE']) || ''),
            pais: String(getVal(['Pais', 'Country', 'País', 'PAÍS']) || ''),
            canal: String(getVal(['Canal', 'Channel', 'CANAL']) || ''),
            formaDePago: String(getVal(['Forma de Pago', 'Payment Method', 'Forma Pago', 'FORMA DE PAGO']) || ''),
            producto: String(getVal(['Producto', 'Product', 'PRODUCTO']) || ''),
            vendedor: String(getVal(['Vendedor', 'Seller', 'VENDEDOR']) || ''),
            fecha: isValid(fecha) ? fecha : new Date(),
            ventas: parseNum(getVal(['Ventas', 'Sales', 'VENTAS'])),
            cantidad: parseNum(getVal(['Cantidad', 'Quantity', 'CANTIDAD'])),
          };
        });

      if (processed.length === 0) {
        throw new Error('No se encontraron datos válidos en el archivo.');
      }

      onDataLoaded(processed);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al procesar el archivo');
    }
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const reader = new FileReader();

    if (file.name.endsWith('.csv')) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          processData(results.data);
        },
        error: (error) => {
          onError(`Error al leer CSV: ${error.message}`);
        }
      });
    } else {
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array', cellDates: true });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);
          processData(jsonData);
        } catch (err) {
          onError('Error al leer el archivo Excel. Asegúrate de que sea un formato válido.');
        }
      };
      reader.readAsArrayBuffer(file);
    }
  }, [onDataLoaded, onError]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv']
    },
    multiple: false,
    onDragEnter: undefined,
    onDragOver: undefined,
    onDragLeave: undefined
  });

  return (
    <div
      {...getRootProps()}
      className={`
        relative group cursor-pointer
        border-2 border-dashed rounded-2xl p-12
        transition-all duration-300 ease-in-out
        flex flex-col items-center justify-center gap-4
        ${isDragActive 
          ? 'border-primary bg-primary/5 scale-[1.02]' 
          : 'border-border hover:border-primary/50 hover:bg-white/5'
        }
      `}
    >
      <input {...getInputProps()} />
      
      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-300">
        <Upload size={32} />
      </div>

      <div className="text-center">
        <h3 className="text-xl font-semibold text-text-primary mb-1">
          {isDragActive ? 'Suelta el archivo aquí' : 'Carga tus datos de ventas'}
        </h3>
        <p className="text-text-secondary text-sm max-w-xs mx-auto">
          Arrastra y suelta tu archivo Excel (.xlsx, .xls) o CSV aquí, o haz clic para seleccionar.
        </p>
      </div>

      <div className="flex items-center gap-6 mt-4 text-[10px] font-bold text-text-secondary uppercase tracking-widest">
        <div className="flex items-center gap-1.5">
          <FileSpreadsheet size={14} className="text-emerald-500" />
          <span>Excel / CSV</span>
        </div>
        <div className="flex items-center gap-1.5">
          <AlertCircle size={14} className="text-primary" />
          <span>Columnas: Cliente, País, Canal, Ventas...</span>
        </div>
      </div>
    </div>
  );
};
