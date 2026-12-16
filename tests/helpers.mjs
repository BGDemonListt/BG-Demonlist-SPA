import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AxiosError, AxiosHeaders } from 'axios';

export function renderHook(hook) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  let result;
  function Harness() { result = hook(); return null; }
  renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(Harness)));
  return { result, client };
}

export function response(config, data, status = 200) {
  return { config, data, status, statusText: String(status), headers: new AxiosHeaders() };
}

export function httpError(config, status) {
  return new AxiosError(`HTTP ${status}`, 'ERR_BAD_RESPONSE', config, undefined, response(config, { message: `HTTP ${status}` }, status));
}

export function page(content, currentPage = 1, totalPages = 1, size = 20) {
  return { content, page: currentPage, totalPages, totalElements: content.length * totalPages, size };
}
