import type { Meta, StoryObj } from '@storybook/react-vite';
import { darkPanel } from '../../storybook/decorators';
import { PartsNav } from './PartsNav';

const meta: Meta<typeof PartsNav> = {
  title: 'Work/PartsNav',
  component: PartsNav,
  decorators: [darkPanel],
};

export default meta;
type Story = StoryObj<typeof PartsNav>;

export const ThirdPartCurrent: Story = {
  args: {
    title: 'Parts of Cyber',
    items: ['Cyber App', 'Cyber Core', 'Cyber Web', 'Cyber Connect', 'Cyber Data'].map((name, i) => ({
      name,
      href: `#${i}`,
      current: i === 2,
    })),
  },
};
