export function mockDelay(_ms?: number): Promise<void> {
  void _ms;
  return Promise.resolve();
}
