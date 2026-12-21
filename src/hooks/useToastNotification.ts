import { Bounce, toast, type ToastOptions } from 'react-toastify';

export type NotificationType = 'error' | 'success';

const commonOptions: ToastOptions = {
  position: 'top-right',
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
  transition: Bounce,
};

const emitToast = (
  content: string,
  type: NotificationType = 'error',
  customOptions?: ToastOptions,
) => {
  toast(content, {
    ...commonOptions,
    ...customOptions,
    type,
  });
};

export const useToastNotification = () => {
  return {
    emitToast,
  };
};
