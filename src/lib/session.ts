import type { QueryClient } from '@tanstack/react-query';
import { FETCH_ME_QUERY_KEY } from '../hooks/auth/useFetchMe';
import { FETCH_MY_RECORDS_QUERY_KEY } from '../hooks/records/useFetchMyRecords';
import { FETCH_MY_PLAYER_CLAIMS_QUERY_KEY } from '../hooks/players/useFetchMyPlayerClaims';

export function clearSession(client: QueryClient): void {
  void client.cancelQueries({ queryKey: [FETCH_ME_QUERY_KEY] });
  client.setQueryData([FETCH_ME_QUERY_KEY], null);
  client.removeQueries({ queryKey: [FETCH_MY_RECORDS_QUERY_KEY] });
  client.removeQueries({ queryKey: [FETCH_MY_PLAYER_CLAIMS_QUERY_KEY] });
}
