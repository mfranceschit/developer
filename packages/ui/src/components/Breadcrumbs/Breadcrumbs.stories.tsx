import type { Meta, StoryObj } from '@storybook/react-vite';
import { darkPanel } from '../../storybook/decorators';
import { Breadcrumbs } from './Breadcrumbs';

const meta: Meta<typeof Breadcrumbs> = {
  title: 'Components/Breadcrumbs',
  component: Breadcrumbs,
  decorators: [darkPanel],
  args: { label: 'Breadcrumb' },
};

export default meta;
type Story = StoryObj<typeof Breadcrumbs>;

export const TwoLevels: Story = {
  args: { items: [{ label: 'Projects', href: '#' }, { label: 'Operations IQ' }] },
};

export const ThreeLevels: Story = {
  args: {
    items: [{ label: 'Projects', href: '#' }, { label: 'Cyber', href: '#' }, { label: 'Cyber Web' }],
  },
};
