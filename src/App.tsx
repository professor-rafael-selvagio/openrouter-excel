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

  const handleSetupComplete = (apiKey: string, model: string) => {
    saveApiKey(apiKey);
    saveModel(model);
    setSettings({ apiKey, model });
  };

  const handleRemoveKey = () => {
    clearApiKey();
    setSettings((prev) => ({ ...prev, apiKey: '' }));
  };

  if (!settings.apiKey) {
    return <ApiKeySetup initialModel={settings.model} onComplete={handleSetupComplete} />;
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
          onSave={handleSetupComplete}
          onRemoveKey={handleRemoveKey}
          onClose={() => setShowSettings(false)}
        />
      )}
    </>
  );
};

export default App;
