import React, { useState } from 'react';
import { ApiKeySetup } from './components/ApiKeySetup';
import { ChatPanel } from './components/ChatPanel';
import { SettingsModal, type SettingsTab } from './components/SettingsModal';
import { clearApiKey, loadSettings, saveApiKey, saveModel } from './services/storage';

interface AppProps {
  isExcelHost: boolean;
}

export const App: React.FC<AppProps> = ({ isExcelHost }) => {
  const [settings, setSettings] = useState(() => loadSettings());
  const [settingsModal, setSettingsModal] = useState<{ open: boolean; tab: SettingsTab }>({
    open: false,
    tab: 'general',
  });

  const handleSetupComplete = (apiKey: string, model: string, clearOnClose: boolean) => {
    saveApiKey(apiKey, clearOnClose);
    saveModel(model);
    setSettings({ apiKey, model, clearOnClose });
  };

  const handleRemoveKey = () => {
    clearApiKey();
    setSettings((prev) => ({ ...prev, apiKey: '', clearOnClose: true }));
  };

  if (!settings.apiKey) {
    return (
      <ApiKeySetup
        initialModel={settings.model}
        initialClearOnClose={settings.clearOnClose}
        onComplete={handleSetupComplete}
      />
    );
  }

  return (
    <>
      <ChatPanel
        apiKey={settings.apiKey}
        model={settings.model}
        isExcelHost={isExcelHost}
        onOpenSettings={(tab = 'general') => setSettingsModal({ open: true, tab })}
      />
      {settingsModal.open && (
        <SettingsModal
          currentApiKey={settings.apiKey}
          currentModel={settings.model}
          currentClearOnClose={settings.clearOnClose}
          initialTab={settingsModal.tab}
          onSave={handleSetupComplete}
          onRemoveKey={handleRemoveKey}
          onClose={() => setSettingsModal({ open: false, tab: 'general' })}
        />
      )}
    </>
  );
};

export default App;
