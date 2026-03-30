import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, Users, ShoppingBag, DollarSign, 
  BarChart3, LayoutDashboard, Download, RefreshCw,
  AlertCircle, ChevronRight, Search, Bell, Settings,
  PieChart as PieChartIcon, Package, Truck, Share2, Filter,
  Moon, Sun, LogOut, CreditCard
} from 'lucide-react';
import { SalesData, FilterState, DashboardStats } from './types';
import { FileUpload } from './components/FileUpload';
import { StatsCard } from './components/StatsCard';
import { FilterSidebar } from './components/FilterSidebar';
import { SalesByDateChart, SalesByCountryChart, SalesByChannelChart } from './components/Charts';
import { DataTable } from './components/DataTable';
import { format, isWithinInterval, parseISO, startOfMonth, endOfMonth } from 'date-fns';
import { formatCOP } from './lib/utils';

export default function App() {
  const [rawData, setRawData] = useState<SalesData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('Overview');
  const [filters, setFilters] = useState<FilterState>({
    fechaInicio: '',
    fechaFin: '',
    paises: [],
    canales: [],
    vendedores: [],
    productos: [],
    formasDePago: [],
  });

  const options = useMemo(() => {
    if (rawData.length === 0) return {
      paises: [], canales: [], vendedores: [], productos: [], formasDePago: []
    };
    
    return {
      paises: Array.from(new Set(rawData.map(d => d.pais))).sort(),
      canales: Array.from(new Set(rawData.map(d => d.canal))).sort(),
      vendedores: Array.from(new Set(rawData.map(d => d.vendedor))).sort(),
      productos: Array.from(new Set(rawData.map(d => d.producto))).sort(),
      formasDePago: Array.from(new Set(rawData.map(d => d.formaDePago))).sort(),
    };
  }, [rawData]);

  const filteredData = useMemo(() => {
    return rawData.filter(item => {
      const dateMatch = (!filters.fechaInicio || item.fecha >= parseISO(filters.fechaInicio)) &&
                        (!filters.fechaFin || item.fecha <= parseISO(filters.fechaFin));
      const paisMatch = filters.paises.length === 0 || filters.paises.includes(item.pais);
      const canalMatch = filters.canales.length === 0 || filters.canales.includes(item.canal);
      const vendedorMatch = filters.vendedores.length === 0 || filters.vendedores.includes(item.vendedor);
      const productoMatch = filters.productos.length === 0 || filters.productos.includes(item.producto);
      const pagoMatch = filters.formasDePago.length === 0 || filters.formasDePago.includes(item.formaDePago);

      return dateMatch && paisMatch && canalMatch && vendedorMatch && productoMatch && pagoMatch;
    });
  }, [rawData, filters]);

  const stats = useMemo((): DashboardStats => {
    const totalVentas = filteredData.reduce((acc, curr) => acc + curr.ventas, 0);
    const totalCantidad = filteredData.reduce((acc, curr) => acc + curr.cantidad, 0);
    const totalClientes = new Set(filteredData.map(d => d.cliente)).size;
    
    return {
      totalVentas,
      totalCantidad,
      ticketPromedio: filteredData.length > 0 ? totalVentas / filteredData.length : 0,
      totalClientes
    };
  }, [filteredData]);

  const chartData = useMemo(() => {
    const byDate = filteredData.reduce((acc: any, curr) => {
      const dateStr = format(curr.fecha, 'yyyy-MM-dd');
      acc[dateStr] = (acc[dateStr] || 0) + curr.ventas;
      return acc;
    }, {});
    const salesByDate = Object.entries(byDate)
      .map(([fecha, ventas]) => ({ fecha, ventas }))
      .sort((a, b) => a.fecha.localeCompare(b.fecha));

    const byCountry = filteredData.reduce((acc: any, curr) => {
      acc[curr.pais] = (acc[curr.pais] || 0) + curr.ventas;
      return acc;
    }, {});
    const salesByCountry = Object.entries(byCountry)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => (b.value as number) - (a.value as number))
      .slice(0, 8);

    const byChannel = filteredData.reduce((acc: any, curr) => {
      acc[curr.canal] = (acc[curr.canal] || 0) + curr.ventas;
      return acc;
    }, {});
    const salesByChannel = Object.entries(byChannel)
      .map(([name, value]) => ({ name, value }));

    return { salesByDate, salesByCountry, salesByChannel };
  }, [filteredData]);

  const [isLive, setIsLive] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    let interval: any;
    if (isLive && rawData.length > 0) {
      interval = setInterval(() => {
        const randomBase = rawData[Math.floor(Math.random() * rawData.length)];
        const newSale: SalesData = {
          ...randomBase,
          fecha: new Date(),
          ventas: Math.floor(Math.random() * 500000) + 50000,
          cantidad: Math.floor(Math.random() * 5) + 1,
          cliente: `Nuevo Cliente ${Math.floor(Math.random() * 1000)}`
        };
        setRawData(prev => [newSale, ...prev].slice(0, 5000));
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isLive, rawData.length]);

  const handleChartClick = (type: keyof FilterState, value: string) => {
    setFilters(prev => {
      const current = prev[type] as string[];
      if (current.includes(value)) {
        return { ...prev, [type]: current.filter(v => v !== value) };
      }
      return { ...prev, [type]: [...current, value] };
    });
  };

  const resetFilters = () => {
    setFilters({
      fechaInicio: '',
      fechaFin: '',
      paises: [],
      canales: [],
      vendedores: [],
      productos: [],
      formasDePago: [],
    });
  };

  const loadDemoData = () => {
    const demoData: SalesData[] = [
      { cliente: 'Supermercados Peruanos', pais: 'Ecuador', canal: 'Punto de Venta', formaDePago: 'Cheque', producto: 'GPS glaciar', vendedor: 'Hernando Portilla', fecha: new Date(2024, 2, 6), ventas: 508500, cantidad: 2 },
      { cliente: 'Gessa', pais: 'Ecuador', canal: 'Punto de Venta', formaDePago: 'Cheque', producto: 'Mochila Canyon Mula Weekender', vendedor: 'Patricia Angarita', fecha: new Date(2024, 2, 6), ventas: 476300, cantidad: 2 },
      { cliente: 'Automercados Plaza\'s', pais: 'Ecuador', canal: 'Punto de Venta', formaDePago: 'Cheque', producto: 'GPS glaciar', vendedor: 'Patricia Angarita', fecha: new Date(2024, 2, 6), ventas: 448350, cantidad: 2 },
      { cliente: 'Supermercados Peruanos', pais: 'Guatemala', canal: 'Punto de Venta', formaDePago: 'Cheque', producto: 'Mochila Canyon Mula Weekender', vendedor: 'Armando Casas', fecha: new Date(2024, 2, 6), ventas: 430850, cantidad: 2 },
      { cliente: 'Hipermaxi', pais: 'Peru', canal: 'Punto de Venta', formaDePago: 'Cheque', producto: 'Mochila Canyon Mula Weekender', vendedor: 'Armando Casas', fecha: new Date(2024, 2, 6), ventas: 387250, cantidad: 2 },
      { cliente: 'Super Selectos', pais: 'Panama', canal: 'Teléfono', formaDePago: 'Teléfono', producto: 'Mochila Canyon Mula Weekender', vendedor: 'Armando Casas', fecha: new Date(2024, 2, 6), ventas: 352550, cantidad: 2 },
    ];
    setRawData(demoData);
  };

  return (
    <div className="flex h-screen bg-background text-text-primary overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar border-r border-border flex flex-col shrink-0">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white">
            <TrendingUp size={20} />
          </div>
          <span className="text-xl font-bold tracking-tight">Análisis de Ventas</span>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          <a href="#" className="sidebar-item sidebar-item-active">
            <LayoutDashboard size={18} />
            Tablero
          </a>
          <a href="#" className="sidebar-item sidebar-item-inactive">
            <ShoppingBag size={18} />
            Ventas
          </a>
          <a href="#" className="sidebar-item sidebar-item-inactive">
            <BarChart3 size={18} />
            Analítica
          </a>
          <div className="pt-4 pb-2 px-4 text-[10px] font-bold text-text-secondary uppercase tracking-widest">Gestión</div>
          <a href="#" className="sidebar-item sidebar-item-inactive">
            <Package size={18} />
            Enriquecer
          </a>
          <a href="#" className="sidebar-item sidebar-item-inactive">
            <Truck size={18} />
            Envío
          </a>
          <a href="#" className="sidebar-item sidebar-item-inactive">
            <Settings size={18} />
            Integración
          </a>
        </nav>

        <div className="p-4">
          <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center text-primary mb-3">
              <CreditCard size={16} />
            </div>
            <p className="text-xs font-medium mb-1">Obtén analítica detallada</p>
            <p className="text-[10px] text-text-secondary mb-3">Mejora a pro para más funciones</p>
            <button className="w-full py-2 bg-white text-black text-[10px] font-bold rounded-lg hover:bg-white/90 transition-colors">
              Mejorar Ahora
            </button>
          </div>
          
          <div className="mt-4 flex items-center justify-between px-2">
            <div className="flex items-center gap-2 text-xs text-text-secondary">
              {isDarkMode ? <Moon size={14} /> : <Sun size={14} />}
              {isDarkMode ? 'Modo Oscuro' : 'Modo Claro'}
            </div>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`w-8 h-4 rounded-full relative transition-colors ${isDarkMode ? 'bg-primary' : 'bg-zinc-600'}`}
            >
              <motion.div 
                animate={{ x: isDarkMode ? 18 : 2 }}
                className="absolute top-1 w-2 h-2 bg-white rounded-full" 
              />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Filter Sidebar Overlay */}
        <AnimatePresence>
          {isFilterOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsFilterOpen(false)}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm z-40"
              />
              <motion.div 
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute right-0 top-0 bottom-0 w-80 z-50 shadow-2xl"
              >
                <FilterSidebar 
                  filters={filters}
                  options={options}
                  onChange={setFilters}
                  onReset={resetFilters}
                  onClose={() => setIsFilterOpen(false)}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Top Bar */}
        <header className="h-16 border-b border-border flex items-center justify-between px-8 shrink-0">
          <h2 className="text-2xl font-bold tracking-tight">Análisis de Ventas</h2>
          
          <div className="flex items-center gap-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={16} />
              <input 
                type="text" 
                placeholder="Escribe aquí para empezar a buscar..." 
                className="bg-white/5 border border-border rounded-xl pl-10 pr-4 py-2 text-xs w-64 focus:outline-none focus:border-primary transition-colors"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-text-secondary border border-border px-1 rounded">⌘+/</span>
            </div>
            
            <div className="flex items-center gap-4">
              <button className="text-text-secondary hover:text-white transition-colors">
                <Bell size={20} />
              </button>
              <button className="text-text-secondary hover:text-white transition-colors">
                <Settings size={20} />
              </button>
              <div className="w-8 h-8 rounded-full bg-zinc-800 border border-border overflow-hidden">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(process.env.USER_EMAIL || 'user')}`} alt="Avatar" referrerPolicy="no-referrer" />
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-thin scrollbar-thumb-zinc-800">
          <AnimatePresence mode="wait">
            {rawData.length === 0 ? (
              <motion.div 
                key="upload"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="h-full flex items-center justify-center"
              >
                <div className="max-w-2xl w-full text-center">
                  <h2 className="text-4xl font-bold mb-4 tracking-tight">Transforma tus datos en decisiones</h2>
                  <p className="text-text-secondary text-lg mb-12">Sube tu archivo de ventas y obtén un análisis detallado en segundos.</p>
                  
                  <FileUpload onDataLoaded={setRawData} onError={setError} />

                  <button onClick={loadDemoData} className="mt-6 text-sm font-medium text-primary hover:text-secondary flex items-center gap-2 mx-auto">
                    <RefreshCw size={14} />
                    <span>Cargar datos de demostración</span>
                  </button>

                  {error && (
                    <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-500 text-sm">
                      <AlertCircle size={18} />
                      <p>{error}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                {/* Sub Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-8 border-b border-border">
                    {['Resumen', 'Notificaciones', 'Historial'].map(tab => (
                      <button 
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`pb-4 text-sm font-medium transition-colors relative ${
                          activeTab === tab ? 'text-white' : 'text-text-secondary hover:text-white'
                        }`}
                      >
                        {tab}
                        {activeTab === tab && (
                          <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-border rounded-xl text-xs text-text-secondary">
                      <TrendingUp size={14} />
                      28 Aug - 15 Dec, 2024
                    </div>
                    <button onClick={() => setIsLive(!isLive)} className={`flex items-center gap-2 px-3 py-2 border rounded-xl text-xs font-medium transition-all ${
                      isLive ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-white/5 border-border text-text-secondary hover:text-white'
                    }`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-500'}`} />
                      {isLive ? 'Modo En Vivo' : 'Ir En Vivo'}
                    </button>
                    <button onClick={() => setIsFilterOpen(true)} className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-border rounded-xl text-xs text-text-secondary hover:text-white transition-colors">
                      <Filter size={14} />
                      Filtrar
                    </button>
                    <button className="flex items-center gap-2 px-3 py-2 bg-primary text-white rounded-xl text-xs font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-colors">
                      <Share2 size={14} />
                      Compartir
                    </button>
                  </div>
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                  <StatsCard 
                    title="Ingresos Totales" 
                    value={formatCOP(stats.totalVentas)} 
                    icon={DollarSign} 
                    isGradient
                    description="+12.5%"
                  />
                  <StatsCard 
                    title="Ganancia" 
                    value={formatCOP(stats.totalVentas * 0.15)} 
                    icon={TrendingUp} 
                    description="+8.12%"
                  />
                  <StatsCard 
                    title="Cantidad Total" 
                    value={stats.totalCantidad.toLocaleString()} 
                    icon={ShoppingBag} 
                    description="-5.18%"
                  />
                  <StatsCard 
                    title="Clientes Totales" 
                    value={stats.totalClientes.toLocaleString()} 
                    icon={Users} 
                    description="+25.45%"
                  />
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  <div className="xl:col-span-2">
                    <SalesByDateChart 
                      data={chartData.salesByDate} 
                      title="Analítica de Ventas" 
                    />
                  </div>
                  <div className="xl:col-span-1">
                    <SalesByCountryChart 
                      data={chartData.salesByCountry} 
                      title="Sesiones por País" 
                      onClick={(val) => handleChartClick('paises', val)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  <div className="xl:col-span-1">
                    <SalesByChannelChart 
                      data={chartData.salesByChannel} 
                      title="Distribución por Canal" 
                      onClick={(val) => handleChartClick('canales', val)}
                    />
                  </div>
                  <div className="xl:col-span-2">
                    <DataTable data={filteredData} />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer */}
          <footer className="mt-auto py-6 border-t border-border text-center">
            <p className="text-xs text-text-secondary">
              Creado por: Willy Raul Ccama Ccori - Curso de Excel con IA
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}
