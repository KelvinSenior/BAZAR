import { cx, money } from '@/lib/format'
import type { Fulfilment, Quote } from '@/types'

export function Receipt({ quote: q, fulfilment, paid }: { quote: Quote; fulfilment: Fulfilment; paid?: string }) {
  const rows: [string, number, boolean][] = [
    ['Food', q.subtotal, true],
    ['Delivery', q.delivery, fulfilment === 'delivery'],
    ['Service fee', q.service, true],
    ['Rider tip', q.tip, q.tip > 0],
    [q.promo?.code ?? 'Discount', -q.discount, q.discount > 0],
  ]
  return (
    <dl className="space-y-1.5 tabular-nums">
      {rows.filter((r) => r[2]).map(([label, value]) => (
        <div key={label} className={cx('flex justify-between', value < 0 && 'text-leaf')}><dt>{label}</dt><dd>{label === 'Delivery' && value === 0 ? 'Free' : money(value)}</dd></div>
      ))}
      <div className="flex justify-between border-t border-line pt-2.5 text-lg font-bold"><dt>{paid ?? 'Total'}</dt><dd>{money(q.total)}</dd></div>
    </dl>
  )
}
