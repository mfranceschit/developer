import type { Meta, StoryObj } from '@storybook/react-vite';
import { darkPanel } from '../../storybook/decorators';
import { BuildSteps } from './BuildSteps';

const meta: Meta<typeof BuildSteps> = {
  title: 'Work/BuildSteps',
  component: BuildSteps,
  decorators: [darkPanel],
};

export default meta;
type Story = StoryObj<typeof BuildSteps>;

export const CyberParts: Story = {
  args: {
    items: [
      { name: 'Cyber App', href: '#app', kinds: 'Code', tagline: 'An iOS and Android app that suggests offers from each shopper’s favourite brands.', stack: 'React Native · Zustand · OneSignal · Mixpanel +9' },
      { name: 'Cyber Core', href: '#core', kinds: 'Code · Infrastructure', tagline: 'A private library shared by the app and the website. It cut duplicated code by 60%.', stack: 'TypeScript · tsup · Jest · GitHub Actions +3' },
      { name: 'Cyber Web', href: '#web', kinds: 'Code · Infrastructure', tagline: 'cyber.cl on Next.js and AWS, launched at Cyber Day 2024 for 100,000+ concurrent users.', stack: 'Next.js · React · TypeScript · MUI +10' },
      { name: 'Cyber Connect', href: '#connect', kinds: 'Code · Infrastructure', stack: 'Next.js · TypeScript · AWS · SST +4' },
      { name: 'Cyber Data', href: '#data', kinds: 'Data · Infrastructure', tagline: 'A serverless pipeline that turns Mixpanel events into dashboards, 2 GB an hour.', stack: 'Python · AWS Glue · Apache Spark · OpenSearch +6' },
    ],
  },
};
