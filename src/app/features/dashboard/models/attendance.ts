import { localDate } from '../../../shared/utils/local-date';
import { CheckIn } from './check-in.model';

export function attendance(days: number, visits: CheckIn[]) {
  const today = new Date();
  const totals = new Map<string, number>();
  for (const visit of visits) totals.set(visit.date, (totals.get(visit.date) ?? 0) + 1);
  return Array.from({ length: days }, (_, index) => {
    const offset = days - index - 1;
    const day = new Date(today);
    day.setDate(today.getDate() - offset);
    const date = localDate(day);
    day.setDate(day.getDate() - days);
    const priorDate = localDate(day);
    return {
      date,
      count: totals.get(date) ?? 0,
      prior: totals.get(priorDate) ?? 0,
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
