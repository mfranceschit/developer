import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Button } from '../Button/Button';
import { OrderedList } from './OrderedList';

type Item = { id: string; name: string };

const items: Item[] = [
  { id: 'backend', name: 'Client Portal: Backend' },
  { id: 'frontend', name: 'Client Portal: Frontend' },
  { id: 'ai', name: 'AI Interviewer' },
];

const meta: Meta<typeof OrderedList<Item>> = {
  title: 'Components/OrderedList',
  component: OrderedList,
  args: {
    items,
    getKey: (item: Item) => item.id,
    getLabel: (item: Item) => item.name,
    renderItem: (item: Item) => <span className="font-sans text-sm">{item.name}</span>,
    onChange: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof OrderedList<Item>>;

export const ThreeItems: Story = {};

export const SingleItem: Story = {
  args: { items: items.slice(0, 1) },
};

export const EmptyWithFooter: Story = {
  args: {
    items: [],
    footer: (
      <Button variant="outline" size="sm">
        Add project
      </Button>
    ),
  },
};

function InteractiveList() {
  const [value, setValue] = useState(items);
  return (
    <OrderedList
      items={value}
      getKey={(item) => item.id}
      getLabel={(item) => item.name}
      renderItem={(item) => <span className="font-sans text-sm">{item.name}</span>}
      onChange={setValue}
      footer={
        <Button variant="outline" size="sm" onClick={() => setValue(items)}>
          Reset
        </Button>
      }
    />
  );
}

export const Interactive: Story = {
  render: () => <InteractiveList />,
};
