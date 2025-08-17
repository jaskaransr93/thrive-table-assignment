import { createFileRoute } from '@tanstack/react-router';
import TableDemo from '@/components/DemoPage';

export const Route = createFileRoute('/demo/table')({
  component: TableDemo,
})
