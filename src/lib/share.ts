import { toast } from '@/stores/ui'
import type { Recipe } from '@/types'
import { encodeRecipe, suggestName } from './recipe'

export async function shareDish(r: Recipe) {
  const title = r.name || suggestName(r)
  const url = `${location.origin}/d/${encodeRecipe(r)}`
  try {
    // Phones get the native share sheet; everything else copies the link.
    if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title, text: `I built this on BAZAR: ${title}`, url })
    else {
      await navigator.clipboard.writeText(url)
      toast('Link copied. Anyone who opens it can order your dish.')
    }
  } catch (e) {
    if ((e as Error).name !== 'AbortError') toast('We could not copy the link. Check your browser’s clipboard permission.', 'error')
  }
}
