export interface SalesData {
  cliente: string;
  pais: string;
  canal: string;
  formaDePago: string;
  producto: string;
  vendedor: string;
  fecha: Date;
  ventas: number;
  cantidad: number;
}

export interface DashboardStats {
  totalVentas: number;
  totalCantidad: number;
  ticketPromedio: number;
  totalClientes: number;
}

export interface FilterState {
  fechaInicio: string;
  fechaFin: string;
  paises: string[];
  canales: string[];
  vendedores: string[];
  productos: string[];
  formasDePago: string[];
}
