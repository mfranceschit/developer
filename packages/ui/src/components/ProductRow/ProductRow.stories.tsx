import type { Meta, StoryObj } from '@storybook/react-vite';
import { darkPanel } from '../../storybook/decorators';
import { ProductRow } from './ProductRow';

const meta: Meta<typeof ProductRow> = {
  title: 'Work/ProductRow',
  component: ProductRow,
  decorators: [darkPanel],
  args: {
    name: 'Operations IQ',
    clientLabel: 'Client',
    tagline: 'Bulk document intake that tells operations teams whether a household is In Good Order.',
    href: '#',
    stack: 'React · TypeScript · Vite · TanStack Router +6',
    kinds: 'Code · Infrastructure',
  },
};

export default meta;
type Story = StoryObj<typeof ProductRow>;

export const Default: Story = {};

export const WithClient: Story = {
  args: { name: 'PrintSmart', client: 'Smart Levels Media', tagline: 'Online printing store moved from Visual Basic to C# and .NET.' },
};
