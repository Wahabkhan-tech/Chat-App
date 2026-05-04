"use client";

import React from 'react';
import { useAppContext } from '@/context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const ToastContainer: React.FC = () => {
  const { state, dispatch } = useAppContext();

  return (
    <div 
      className="fixed top-4 right-4 z-[var(--z-toast)] flex flex-col gap-3"
      style={{ pointerEvents: 'none' }}
    >
      {state.toasts.map((toast) => (
        <div
          key={toast.id}
          style={{ pointerEvents: 'all' }}
          className={cn(
            "bg-card text-card-foreground rounded-xl shadow-xl border-l-4 px-4 py-3 flex items-center gap-3 min-w-[300px] animate-in slide-in-from-right-full duration-300",
            toast.type === 'success' ? 'border-green-500' : 
            toast.type === 'error' ? 'border-destructive' : 'border-blue-500'
          )}
        >
          {toast.type === 'success' && <CheckCircle2 className="h-5 w-5 text-green-500" />}
          {toast.type === 'error' && <AlertCircle className="h-5 w-5 text-destructive" />}
          {toast.type === 'info' && <Info className="h-5 w-5 text-blue-500" />}
          
          <p className="text-sm font-semibold flex-1">{toast.message}</p>
          
          <button 
            onClick={() => dispatch({ type: 'REMOVE_TOAST', payload: toast.id })}
            className="p-1 hover:bg-muted rounded-full text-muted-foreground transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;