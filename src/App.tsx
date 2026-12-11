import React, { useState } from 'react';
import { ApiKeySetup } from './components/ApiKeySetup';
import { ChatPanel } from './components/ChatPanel';
import { SettingsModal } from './components/SettingsModal';
import { clearApiKey, loadSettings, saveApiKey, saveModel } from './services/storage';

interface AppProps {
  isExcelHost: boolean;
}

export const App: React.FC<AppProps> = ({ isExcelHost }) => {
  const [settings, setSettings] = useState(() => loadSettings());
  const [showSettings, setShowSettings] = useState(false);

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
        onOpenSettings={() => setShowSettings(true)}
      />
      {showSettings && (
        <SettingsModal
          currentApiKey={settings.apiKey}
          currentModel={settings.model}
          currentClearOnClose={settings.clearOnClose}
          onSave={handleSetupComplete}
          onRemoveKey={handleRemoveKey}
          onClose={() => setShowSettings(false)}
        />
      )}
    </>
  );
};

export default App;
