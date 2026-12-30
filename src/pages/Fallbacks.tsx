import { useRouteError } from 'react-router'
import { DishArt } from '@/art/DishArt'
import { Button, ButtonLink, Empty, useTitle } from '@/components/ui'

export function NotFound() {
  useTitle('Page not found')
  return (
    <div className="wrap"><Empty art={<DishArt format="bowl" picks={['chilli']} />} title="This page is not on the menu" action={<ButtonLink to="/">Browse kitchens</ButtonLink>}>The link may be old, or the address mistyped.</Empty></div>
  )
}

export function RouteError() {
  const error = useRouteError()
  console.error(error)
  return (
    <div className="wrap"><Empty art={<DishArt format="bowl" picks={['chilli']} />} title="Something broke on our side" action={<Button onClick={() => location.reload()}>Reload the page</Button>}>Your basket and orders are safe. Reload to carry on.</Empty></div>
  )
}
