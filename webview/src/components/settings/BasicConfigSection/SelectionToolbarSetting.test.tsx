import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BRIDGE_READY_EVENT } from '../../../utils/bridgeStartup';
import { SelectionToolbarSetting } from './SelectionToolbarSetting';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('waits for the IDE preference and never persists a default or echoes a menu change', () => {
  vi.stubGlobal('sendToJava', undefined);
  const { unmount } = render(<SelectionToolbarSetting />);
  const toggle = screen.getByRole('checkbox') as HTMLInputElement;
  expect(toggle.disabled).toBe(true);
  expect(toggle.checked).toBe(false);
  const send = vi.fn();
  vi.stubGlobal('sendToJava', send);
  window.dispatchEvent(new Event(BRIDGE_READY_EVENT));
  expect(send).toHaveBeenCalledExactlyOnceWith('get_selection_toolbar_enabled:');
  act(() => window.updateSelectionToolbarEnabled!('false'));
  expect(toggle.disabled).toBe(false);
  expect(toggle.checked).toBe(false);
  act(() => window.updateSelectionToolbarEnabled!('true'));
  act(() => window.updateSelectionToolbarEnabled!('invalid'));
  expect(toggle.checked).toBe(true);
  expect(send).toHaveBeenCalledTimes(1);
  unmount();
  expect(window.updateSelectionToolbarEnabled).toBeUndefined();
  window.dispatchEvent(new Event(BRIDGE_READY_EVENT));
  expect(send).toHaveBeenCalledTimes(1);
});

it('updates the switch only when the project confirms the change', () => {
  const send = vi.fn();
  vi.stubGlobal('sendToJava', send);
  render(<SelectionToolbarSetting />);
  expect(send).toHaveBeenCalledExactlyOnceWith('get_selection_toolbar_enabled:');
  act(() => window.updateSelectionToolbarEnabled!('true'));
  const toggle = screen.getByRole('checkbox') as HTMLInputElement;
  fireEvent.click(toggle);
  expect(send).toHaveBeenLastCalledWith('set_selection_toolbar_enabled:false');
  expect(toggle.checked).toBe(true);
  act(() => window.updateSelectionToolbarEnabled!('false'));
  expect(toggle.checked).toBe(false);
  fireEvent.click(toggle);
  expect(send).toHaveBeenLastCalledWith('set_selection_toolbar_enabled:true');
});
