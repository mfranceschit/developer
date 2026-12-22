import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormField } from '../FormField';
import { Checkbox } from './Checkbox';

const meta: Meta<typeof Checkbox> = {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: {
    label: 'Featured',
  },
};

export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Unchecked: Story = {
  args: { defaultChecked: false },
};

export const Checked: Story = {
  args: { defaultChecked: true },
};

export const Disabled: Story = {
  args: { defaultChecked: false, disabled: true },
};

export const GroupInFormField: Story = {
  render: () => (
    <FormField label="Kinds">
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <Checkbox label="Code" defaultChecked />
        <Checkbox label="Infrastructure" />
        <Checkbox label="Data" />
      </div>
    </FormField>
  ),
};
