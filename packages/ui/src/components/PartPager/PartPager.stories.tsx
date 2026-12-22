import type { Meta, StoryObj } from '@storybook/react-vite';
import { darkPanel } from '../../storybook/decorators';
import { PartPager } from './PartPager';

const previous = { label: '← Previous part', name: 'Cyber Core', href: '#core' };
const next = { label: 'Next part →', name: 'Cyber Connect', href: '#connect' };

const meta: Meta<typeof PartPager> = {
  title: 'Work/PartPager',
  component: PartPager,
  decorators: [darkPanel],
  args: { label: 'Previous and next part' },
};

export default meta;
type Story = StoryObj<typeof PartPager>;

export const Both: Story = { args: { previous, next } };
export const OnlyPrevious: Story = { args: { previous } };
export const OnlyNext: Story = { args: { next } };
