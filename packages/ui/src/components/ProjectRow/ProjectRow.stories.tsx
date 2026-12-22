import type { Meta, StoryObj } from '@storybook/react-vite';
import { darkPanel } from '../../storybook/decorators';
import { ProjectRow } from './ProjectRow';

const meta: Meta<typeof ProjectRow> = {
  title: 'Work/ProjectRow',
  component: ProjectRow,
  decorators: [darkPanel],
  render: (args) => (
    <ol className="m-0 list-none p-0">
      <ProjectRow {...args} />
    </ol>
  ),
};

export default meta;
type Story = StoryObj<typeof ProjectRow>;

export const Default: Story = {
  args: {
    name: 'Frontend Modernization',
    href: '#',
    stack: 'TypeScript · React · TanStack Query · shadcn/ui +7',
    kinds: 'Code · Process',
  },
};
