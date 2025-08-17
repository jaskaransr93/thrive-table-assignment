import { createFileRoute } from '@tanstack/react-router'
import logo from '../logo.svg'
import TableDemo from '@/components/DemoPage'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  return (
    <div>
      <TableDemo />
    </div>
  )
}
