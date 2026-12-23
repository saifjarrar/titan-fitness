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
