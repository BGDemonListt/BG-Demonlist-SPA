import { useEffect, type PropsWithChildren } from 'react';
import { useToastNotification } from '../../hooks/useToastNotification';
import { installApiInterceptors } from '../../lib/apiInterceptors';

export default function AxiosInterceptor({ children }: PropsWithChildren) {
  const { emitToast } = useToastNotification();
  useEffect(() => installApiInterceptors((message) => emitToast(message, 'error')), [emitToast]);
  return children;
}
