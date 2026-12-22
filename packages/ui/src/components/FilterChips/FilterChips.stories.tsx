import type { Meta, StoryObj } from '@storybook/react-vite';
import { darkPanel } from '../../storybook/decorators';
import { FilterChips } from './FilterChips';

const options = [
  { value: 'all', label: 'All', count: 24 },
  { value: 'code', label: 'Code', count: 21 },
  { value: 'infrastructure', label: 'Infrastructure', count: 14 },
  { value: 'data', label: 'Data', count: 2 },
  { value: 'documentation', label: 'Documentation', count: 2 },
  { value: 'process', label: 'Process', count: 3 },
];

const meta: Meta<typeof FilterChips> = {
  title: 'Components/FilterChips',
  component: FilterChips,
  decorators: [darkPanel],
  args: { label: 'Filter by kind of work' },
};

export default meta;
type Story = StoryObj<typeof FilterChips>;

export const AllPressed: Story = {
  args: { options: options.map((o) => ({ ...o, pressed: o.value === 'all' })) },
};

export const KindPressed: Story = {
  args: { options: options.map((o) => ({ ...o, pressed: o.value === 'process' })) },
};
