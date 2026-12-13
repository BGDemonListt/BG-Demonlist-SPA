import { QueryClientProvider as QueryClientProviderLib } from '@tanstack/react-query';
import { type PropsWithChildren } from 'react';
import { queryClient } from '../../lib/queryClient';
import AxiosInterceptor from '../axios-interceptor/AxiosInterceptor';

function QueryClientProvider({ children }: PropsWithChildren) {
  return (
    <AxiosInterceptor>
      <QueryClientProviderLib client={queryClient}>
        {children}
      </QueryClientProviderLib>
    </AxiosInterceptor>
  );
}

export default QueryClientProvider;
