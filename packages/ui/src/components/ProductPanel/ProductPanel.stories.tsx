import type { Meta, StoryObj } from '@storybook/react-vite';
import { darkPanel } from '../../storybook/decorators';
import { ProjectRow } from '../ProjectRow/ProjectRow';
import { ProductPanel } from './ProductPanel';

const thumbnail = {
  src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="96" height="60"><rect width="96" height="60" fill="gray"/></svg>',
  alt: 'Client Portal',
};

const meta: Meta<typeof ProductPanel> = {
  title: 'Work/ProductPanel',
  component: ProductPanel,
  decorators: [darkPanel],
  args: {
    name: 'Client Portal',
    clientLabel: 'Client',
    tagline: 'The app students use every day, with AI copilots and live interview practice.',
    href: '#',
    viewLabel: 'View Client Portal',
    children: (
      <>
        <ProjectRow name="Backend" href="#" stack="Python · FastAPI · SQLAlchemy · PostgreSQL +14" kinds="Code · Infrastructure" />
        <ProjectRow name="Frontend" href="#" stack="React · TypeScript · Vite · TanStack Router +14" kinds="Code · Infrastructure" />
        <ProjectRow name="AI Interviewer" href="#" stack="Pipecat · Amazon Nova Sonic · LangGraph · FastAPI +10" kinds="Code" />
      </>
    ),
  },
};

export default meta;
type Story = StoryObj<typeof ProductPanel>;

export const WithThumbnail: Story = { args: { thumbnail } };

export const WithClient: Story = {
  args: { name: 'Cyber', client: 'Santiago Chamber of Commerce', viewLabel: 'View Cyber' },
};

export const Plain: Story = {};
