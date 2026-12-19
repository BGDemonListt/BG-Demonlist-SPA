import { useFetchGuidelines } from '../../hooks/guidelines/useFetchGuidelines';

export default function GuidelinesLoader() {
  useFetchGuidelines();
  return null;
}
