import React from 'react';
import { motion } from 'motion/react';
import { LucideIcon, MoreHorizontal } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color?: string;
  description?: string;
  isGradient?: boolean;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, color, description, isGradient }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={isGradient ? "gradient-card" : "glass-card"}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className={`p-2 rounded-lg ${isGradient ? 'bg-white/20' : 'bg-primary/10'}`}>
            <Icon className={isGradient ? 'text-white' : 'text-primary'} size={20} />
          </div>
          <button className="text-text-secondary hover:text-white transition-colors">
            <MoreHorizontal size={18} />
          </button>
        </div>
        
        <div>
          <p className={`text-sm font-medium mb-1 ${isGradient ? 'text-white/80' : 'text-text-secondary'}`}>
            {title}
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
            {description && (
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                isGradient ? 'bg-white/20 text-white' : 'bg-emerald-500/10 text-emerald-500'
              }`}>
                {description}
              </span>
            )}
          </div>
          <p className={`text-xs mt-2 ${isGradient ? 'text-white/60' : 'text-text-secondary'}`}>
            Comparado con el mes pasado
          </p>
        </div>
      </div>
    </motion.div>
  );
};
