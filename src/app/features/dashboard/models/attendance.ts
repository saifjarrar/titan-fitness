import { localDate } from '../../../shared/utils/local-date';
import { CheckIn } from './check-in.model';

// Sample daily totals before the demo session. Today is calculated only from visits.
const history = [4, 5, 4, 6, 3, 2, 5, 6, 4, 7, 6, 4, 2, 3, 5, 3, 5, 4, 2, 3, 2, 3, 6, 4, 7, 5, 8];
export function attendance(days: number, visits: CheckIn[]) {
  const today = new Date();
  return Array.from({ length: days }, (_, index) => {
    const offset = days - index - 1;
    const day = new Date(today);
    day.setDate(today.getDate() - offset);
    const date = localDate(day);
    const extra = visits.filter((visit) => visit.date === date).length;
    return {
      date,
      count: (offset ? (history.at(-offset) ?? 0) : 0) + extra,
      prior: history.at(-offset - days) ?? 0,
    };
  });
}
export function curve(values: number[], limit: number): string {
  const step = 600 / (values.length - 1);
  const y = values.map((value) => 180 - (174 * value) / limit);
  return y.slice(1).reduce((line, value, i) => {
    const mid = (i + 0.5) * step;
    return (
      line + ' C ' + mid + ' ' + y[i] + ' ' + mid + ' ' + value + ' ' + (i + 1) * step + ' ' + value
    );
  }, 'M 0 ' + y[0]);
}
