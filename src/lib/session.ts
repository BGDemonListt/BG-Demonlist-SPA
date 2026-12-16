import type { QueryClient } from '@tanstack/react-query';
import { FETCH_ME_QUERY_KEY } from '../hooks/auth/useFetchMe';
import { FETCH_ADMIN_EVENTS_QUERY_KEY } from '../hooks/events/useFetchAdminEvents';
import { FETCH_ADMIN_CLAIMS_QUERY_KEY } from '../hooks/players/useFetchAdminClaims';
import { FETCH_MY_PLAYER_CLAIMS_QUERY_KEY } from '../hooks/players/useFetchMyPlayerClaims';
import { FETCH_PLAYER_LOOKUP_QUERY_KEY } from '../hooks/players/useFetchPlayerLookup';
import { FETCH_ADMIN_RECORDS_QUERY_KEY } from '../hooks/records/useFetchAdminRecords';
import { FETCH_MY_RECORDS_QUERY_KEY } from '../hooks/records/useFetchMyRecords';
import { FETCH_ADMIN_USERS_QUERY_KEY } from '../hooks/users/useFetchAdminUsers';

export function clearSession(client: QueryClient): void {
  void client.cancelQueries({ queryKey: [FETCH_ME_QUERY_KEY] });
  client.setQueryData([FETCH_ME_QUERY_KEY], null);
  client.removeQueries({ queryKey: [FETCH_MY_RECORDS_QUERY_KEY] });
  client.removeQueries({ queryKey: [FETCH_MY_PLAYER_CLAIMS_QUERY_KEY] });
  client.removeQueries({ queryKey: [FETCH_ADMIN_RECORDS_QUERY_KEY] });
  client.removeQueries({ queryKey: [FETCH_ADMIN_USERS_QUERY_KEY] });
  client.removeQueries({ queryKey: [FETCH_ADMIN_CLAIMS_QUERY_KEY] });
  client.removeQueries({ queryKey: [FETCH_ADMIN_EVENTS_QUERY_KEY] });
  client.removeQueries({ queryKey: [FETCH_PLAYER_LOOKUP_QUERY_KEY] });
}
