import { Toaster, toast as hotToast } from 'react-hot-toast';
import { Check, AlertCircle, Info, LoaderCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

type ToastType = 'success' | 'error' | 'info' | 'loading';

interface ToastOptions {
  duration?: number;
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
}

// Default toast styling
const defaultOptions: ToastOptions = {
  duration: 4000,
  position: 'bottom-center',
};

// Toast icon components based on type
const ToastIcon = ({ type }: { type: ToastType }) => {
  switch (type) {
    case 'success':
      return <Check className="h-5 w-5 text-green-500" />;
    case 'error':
      return <AlertCircle className="h-5 w-5 text-red-500" />;
    case 'info':
      return <Info className="h-5 w-5 text-blue-500" />;
    case 'loading':
      return <LoaderCircle className="h-5 w-5 text-gray-500 animate-spin" />;
    default:
      return null;
  }
};

// Custom toast component
export const ToastProvider = () => {
  return (
    <Toaster
      position="bottom-center"
      reverseOrder={false}
      gutter={8}
      containerStyle={{
        bottom: 40,
        left: 20,
        right: 20,
      }}
      toastOptions={{
        duration: 4000,
        style: {
          background: '#fff',
          color: '#333',
          padding: '12px 16px',
          borderRadius: '6px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          fontSize: '14px',
          maxWidth: '400px',
          width: 'fit-content',
          margin: '0 auto',
        },
      }}
    />
  );
};

// Custom toast creation function
export const toast = {
  success: (message: string, options?: ToastOptions) => {
    return hotToast.custom(
      (t) => (
        <div
          className={cn(
            'flex items-center gap-3 px-4 py-3 dark:bg-gray-800 dark:text-white bg-white text-gray-800 rounded-lg shadow-md border-1 border-emerald-800 dark:border-green-100',
            t.visible ? 'animate-enter' : 'animate-leave'
          )}
          role="alert"
        >
          <ToastIcon type="success" />
          <p className="font-medium">{message}</p>
        </div>
      ),
      { ...defaultOptions, ...options }
    );
  },
  
  error: (message: string, options?: ToastOptions) => {
    return hotToast.custom(
      (t) => (
        <div
          className={cn(
            'flex items-center gap-3 px-4 py-3 bg-white text-gray-800 rounded-lg shadow-md border-l-4 border-red-500',
            t.visible ? 'animate-enter' : 'animate-leave'
          )}
          role="alert"
        >
          <ToastIcon type="error" />
          <p className="font-medium">{message}</p>
        </div>
      ),
      { ...defaultOptions, ...options }
    );
  },
  
  info: (message: string, options?: ToastOptions) => {
    return hotToast.custom(
      (t) => (
        <div
          className={cn(
            'flex items-center gap-3 px-4 py-3 bg-white text-gray-800 rounded-lg shadow-md border-l-4 border-blue-500',
            t.visible ? 'animate-enter' : 'animate-leave'
          )}
          role="alert"
        >
          <ToastIcon type="info" />
          <p className="font-medium">{message}</p>
        </div>
      ),
      { ...defaultOptions, ...options }
    );
  },
  
  loading: (message: string, options?: ToastOptions) => {
    return hotToast.custom(
      (t) => (
        <div
          className={cn(
            'flex items-center gap-3 px-4 py-3 bg-white text-gray-800 rounded-lg shadow-md border-l-4 border-gray-500',
            t.visible ? 'animate-enter' : 'animate-leave'
          )}
          role="alert"
        >
          <ToastIcon type="loading" />
          <p className="font-medium">{message}</p>
        </div>
      ),
      { ...defaultOptions, ...options, duration: Infinity }
    );
  },
  
  // For promise-based toasts
  promise: <T,>(
    promise: Promise<T>,
    {
      loading,
      success,
      error,
    }: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((err: any) => string);
    },
    options?: ToastOptions
  ) => {
    return hotToast.promise(
      promise,
      {
        loading,
        success,
        error,
      },
      {
        ...defaultOptions,
        ...options,
      }
    );
  },
  
  // Dismiss all toasts
  dismiss: () => hotToast.dismiss(),
  
  // Dismiss a specific toast
  dismissById: (id: string) => hotToast.dismiss(id),
};  