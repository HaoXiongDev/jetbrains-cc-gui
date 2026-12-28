import { useEffect, useState } from 'react';
import { sendBridgeEvent } from '../../../utils/bridge';
import { BRIDGE_READY_EVENT } from '../../../utils/bridgeStartup';
import { ToggleSetting } from '../preview/SettingRow';

export function SelectionToolbarSetting() {
  const [enabled, setEnabled] = useState<boolean>();

  useEffect(() => {
    // Both the IDE menu and this switch receive the project's saved value.
    const receive = (value: string) => {
      if (value === 'true' || value === 'false') setEnabled(value === 'true');
    };
    const read = () => sendBridgeEvent('get_selection_toolbar_enabled');
    window.updateSelectionToolbarEnabled = receive;
    window.addEventListener(BRIDGE_READY_EVENT, read);
    if (window.sendToJava) read();
    return () => {
      window.removeEventListener(BRIDGE_READY_EVENT, read);
      if (window.updateSelectionToolbarEnabled === receive) delete window.updateSelectionToolbarEnabled;
    };
  }, []);

  return <ToggleSetting id="selectionToolbar" checked={enabled ?? false} disabled={enabled === undefined}
    onChange={next => sendBridgeEvent('set_selection_toolbar_enabled', String(next))} />;
}
