import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ListFilterBar } from './ListFilterBar';

const sort = { value: 'name', options: [{ value: 'name', label: 'Name' }], onChange: () => {} };

describe('ListFilterBar', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('reports the search once typing pauses, not on every keystroke', () => {
    const onSearchChange = vi.fn();
    render(
      <ListFilterBar search="" onSearchChange={onSearchChange} searchPlaceholder="Search" sort={sort} />,
    );
    const input = screen.getByLabelText('Search');
    fireEvent.change(input, { target: { value: 'd' } });
    fireEvent.change(input, { target: { value: 'de' } });
    fireEvent.change(input, { target: { value: 'dev' } });
    expect(onSearchChange).not.toHaveBeenCalled();
    expect(input).toHaveProperty('value', 'dev');

    act(() => vi.advanceTimersByTime(300));
    expect(onSearchChange).toHaveBeenCalledTimes(1);
    expect(onSearchChange).toHaveBeenCalledWith('dev');
  });

  it('shows a search that changes from outside, such as going back', () => {
    const { rerender } = render(
      <ListFilterBar search="" onSearchChange={() => {}} searchPlaceholder="Search" sort={sort} />,
    );
    rerender(
      <ListFilterBar search="smart" onSearchChange={() => {}} searchPlaceholder="Search" sort={sort} />,
    );
    expect(screen.getByLabelText('Search')).toHaveProperty('value', 'smart');
  });
});
