import type { Meta, StoryObj } from '@storybook/react-vite';
import { darkPanel } from '../../storybook/decorators';
import { ProductPanel } from '../ProductPanel/ProductPanel';
import { ProductRow } from '../ProductRow/ProductRow';
import { ProjectRow } from '../ProjectRow/ProjectRow';
import { WorkChapter } from './WorkChapter';

const parts = [
  { name: 'Cyber App', stack: 'React Native · Zustand · OneSignal · Mixpanel +9', kinds: 'Code' },
  { name: 'Cyber Core', stack: 'TypeScript · tsup · Jest · GitHub Actions +3', kinds: 'Code · Infrastructure' },
  { name: 'Cyber Web', stack: 'Next.js · React · TypeScript · MUI +10', kinds: 'Code · Infrastructure' },
  { name: 'Cyber Connect', stack: 'Next.js · TypeScript · AWS · SST +4', kinds: 'Code · Infrastructure' },
  { name: 'Cyber Data', stack: 'Python · AWS Glue · Apache Spark · OpenSearch +6', kinds: 'Data · Infrastructure' },
];

const meta: Meta<typeof WorkChapter> = {
  title: 'Work/WorkChapter',
  component: WorkChapter,
  decorators: [darkPanel],
};

export default meta;
type Story = StoryObj<typeof WorkChapter>;

export const WithProducts: Story = {
  args: {
    company: 'SAGA Group',
    role: 'Software Frontend Architect',
    period: 'Jul 2023 – Dec 2025',
    summary:
      'Architecture and frontend for the Santiago Chamber of Commerce’s online shopping events, from the mobile app to the data pipeline, plus a real-estate group’s website.',
    children: (
      <>
        <ProductPanel
          name="Cyber"
          client="Santiago Chamber of Commerce"
          clientLabel="Client"
          tagline="The platform behind Cyber Day, Black Friday and Travel Sale."
          href="#"
          viewLabel="View Cyber"
        >
          {parts.map((part) => (
            <ProjectRow key={part.name} href="#" {...part} />
          ))}
        </ProductPanel>
        <ProductRow
          name="grupopatio.com"
          client="Grupo Patio"
          clientLabel="Client"
          tagline="Real-estate site moved from WordPress to Next.js, with organic traffic up 20%."
          href="#"
          stack="Next.js · Sanity CMS · React · Sass +2"
          kinds="Code · Infrastructure"
        />
      </>
    ),
  },
};
