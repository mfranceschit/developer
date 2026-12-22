import type { Meta, StoryObj } from '@storybook/react-vite';
import { darkPanel } from '../../storybook/decorators';
import { FactList } from './FactList';

const meta: Meta<typeof FactList> = {
  title: 'Work/FactList',
  component: FactList,
  decorators: [darkPanel],
};

export default meta;
type Story = StoryObj<typeof FactList>;

export const MadeAtAndClient: Story = {
  args: {
    groups: [
      { label: 'Made at', lines: ['SAGA Group', 'Software Frontend Architect', 'Jul 2023 – Dec 2025'] },
      { label: 'Client', lines: ['Santiago Chamber of Commerce'] },
    ],
  },
};
