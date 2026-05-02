import React from 'react';
import { cn } from '../../lib/utils';

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function GlassCard({ children, className, hover = true, ...props }: GlassCardProps) {
  return (
    <div
      className={cn(
        'glass-card p-8 border transition-all duration-500 overflow-hidden relative shadow-md',
        'dark:bg-slate-900/40 bg-white dark:border-white/5 border-slate-200',
        'dark:text-slate-100 text-slate-900',
        hover && 'hover:shadow-2xl hover:border-emerald-500/20 hover:bg-emerald-500/[0.02]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  type?: 'button' | 'submit' | 'reset';
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
}

export function Button({ 
  className, 
  variant = 'primary', 
  size = 'md', 
  ...props 
}: ButtonProps) {
  const variants = {
    primary: 'bg-emerald-500 text-emerald-950 font-bold hover:bg-emerald-400 border-none rounded-2xl shadow-lg shadow-emerald-500/10',
    secondary: 'bg-white/[0.05] text-slate-300 border border-white/[0.08] hover:bg-white/[0.08] hover:border-white/[0.12] rounded-2xl',
    ghost: 'bg-transparent text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] border-transparent rounded-xl',
    danger: 'bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500/20 rounded-2xl',
  };

  const sizes = {
    sm: 'px-4 py-2 text-xs font-bold tracking-tight',
    md: 'px-6 py-3 text-sm font-bold tracking-tight',
    lg: 'px-8 py-4 text-base font-bold tracking-tight',
  };

  return (
    <button
      className={cn(
        'glass-button inline-flex items-center justify-center font-medium gap-2',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}
