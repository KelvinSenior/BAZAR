// Contact sheet of every drawing. Open /e2e/art.html on the dev server after changing the art.
import { createRoot } from 'react-dom/client'
import { DishArt, IngredientArt } from '@/art/DishArt'
import { ingredients } from '@/data/ingredients'
import { kitchens } from '@/data/kitchens'

createRoot(document.getElementById('root')!).render(
  <div style={{ font: '11px system-ui', background: '#f6f7fb' }}>
    <div id="dishes" style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 6 }}>
      {kitchens.flatMap((k) => k.menu).map((m) => <div key={m.id}><DishArt format={m.art.format} picks={m.art.picks} />{m.name}</div>)}
    </div>
    <div id="parts" style={{ display: 'grid', gridTemplateColumns: 'repeat(14, 1fr)', gap: 6 }}>
      {Object.keys(ingredients).map((id) => <div key={id}><IngredientArt id={id} />{id}</div>)}
    </div>
  </div>,
)
