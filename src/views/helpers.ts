import Handlebars from 'handlebars';

const PHASE_LABELS: Record<string, string> = {
  foundation:  'Foundation',
  rhythm:      'Rhythm',
  lead:        'Lead technique',
  theory:      'Theory',
  improv:      'Improvisation',
  application: 'Application',
};

const PHASE_COLORS: Record<string, string> = {
  foundation:  '#7f77dd',
  rhythm:      '#1d9e75',
  lead:        '#d85a30',
  theory:      '#378add',
  improv:      '#ba7517',
  application: '#d4537e',
};

export function registerHelpers(hbs: typeof Handlebars): void {
  hbs.registerHelper('eq',  (a: unknown, b: unknown) => a === b);
  hbs.registerHelper('neq', (a: unknown, b: unknown) => a !== b);
  hbs.registerHelper('gt',  (a: number,  b: number)  => a > b);
  hbs.registerHelper('lt',  (a: number,  b: number)  => a < b);
  hbs.registerHelper('and', (a: unknown, b: unknown) => Boolean(a && b));
  hbs.registerHelper('or',  (a: unknown, b: unknown) => Boolean(a || b));
  hbs.registerHelper('not', (a: unknown) => !a);

  hbs.registerHelper('json', (v: unknown) => new hbs.SafeString(JSON.stringify(v ?? null)));

  hbs.registerHelper('pluralize', (n: number, singular: string, plural?: string) =>
    n === 1 ? singular : (plural ?? singular + 's'),
  );

  hbs.registerHelper('percent', (num: number, denom: number) => {
    if (!denom) return '0';
    return Math.round((num / denom) * 100);
  });

  hbs.registerHelper('sum', (...args: unknown[]) => {
    args.pop(); // remove Handlebars options object
    return (args as number[]).reduce((a, b) => a + (Number(b) || 0), 0);
  });

  hbs.registerHelper('phaseLabel', (phase: string) => PHASE_LABELS[phase] ?? phase);
  hbs.registerHelper('phaseColor', (phase: string) => PHASE_COLORS[phase] ?? '#888780');

  hbs.registerHelper('formatDate', (iso: string) => {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  });

  hbs.registerHelper('shortDate', (iso: string) => {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  });

  hbs.registerHelper('range', (n: number) => {
    n = Number(n) || 0;
    return Array.from({ length: n }, (_, i) => i + 1);
  });

  hbs.registerHelper('inc', (n: number) => Number(n) + 1);

  hbs.registerHelper('activeClass', function(currentPath: string, matchPath: string) {
    if (matchPath === '/') return currentPath === '/' ? 'active' : '';
    return currentPath?.startsWith(matchPath) ? 'active' : '';
  });

  hbs.registerHelper('minutesToHours', (m: number) => {
    m = Number(m) || 0;
    const h    = Math.floor(m / 60);
    const rest = m % 60;
    if (h === 0) return `${rest}m`;
    if (rest === 0) return `${h}h`;
    return `${h}h ${rest}m`;
  });
}
