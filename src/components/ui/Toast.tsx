"use client";

import React, { useState, useEffect } from 'react';
import { useAppContext } from '@/context/AppContext';
import { CheckCircle2, AlertCircle, Info, X, Undo2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Progress } from './progress';

const ToastContainer: React.FC = () => {
  const { state, dispatch } = useAppContext();

  return (
    <div 
      className="fixed top-4 right-4 z-[var(--z-toast)] flex flex-col gap-3"
      style={{ pointerEvents: 'none' }}
    >
      {state.toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: any }> = ({ toast }) => {
  const { dispatch } = useAppContext();
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    // If there's an undo action, the toast is permanent until clicked or dismissed
    if (toast.onUndo) {
      return; // Do nothing, keep it persistent
    } else {
      const timer = setTimeout(() => {
        dispatch({ type: 'REMOVE_TOAST', payload: toast.id });
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toast, dispatch]);

  return (
    <div
      style={{ pointerEvents: 'all' }}
      className={cn(
        "bg-card text-card-foreground rounded-xl shadow-2xl border border-border px-4 py-3 flex flex-col gap-2 min-w-[300px] animate-in slide-in-from-right-full duration-300",
        toast.onUndo && "border-primary/40 bg-primary/5 ring-1 ring-primary/20"
      )}
    >
      <div className="flex items-center gap-3">
        {toast.type === 'success' && <CheckCircle2 className="h-5 w-5 text-green-500" />}
        {toast.type === 'error' && <AlertCircle className="h-5 w-5 text-destructive" />}
        {toast.type === 'info' && <Info className="h-5 w-5 text-blue-500" />}
        
        <div className="flex-1">
          <p className="text-sm font-bold">{toast.message}</p>
          {toast.onUndo && <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">You can restore this anytime</p>}
        </div>
        
        {toast.onUndo && (
          <button 
            onClick={() => {
              toast.onUndo();
              dispatch({ type: 'REMOVE_TOAST', payload: toast.id });
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-bold hover:bg-primary/90 transition-all shadow-sm active:scale-95"
          >
            <Undo2 className="h-3.5 w-3.5" /> Undo
          </button>
        )}

        <button 
          onClick={() => dispatch({ type: 'REMOVE_TOAST', payload: toast.id })}
          className="p-1 hover:bg-muted rounded-full text-muted-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default ToastContainer;
