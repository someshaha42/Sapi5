import React from 'react';
import { AppRoute } from './types/editor';
import { useEditor } from './state/useEditorStore';
import { HomeScreen } from './components/HomeScreen';
import { EditorScreen } from './components/EditorScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { ProjectSettingsExportPanel } from './components/ProjectSettingsExportPanel';

export const App: React.FC = () => {
  const { route } = useEditor();

  return (
    <div className="h-full w-full overflow-hidden">
      {route === AppRoute.HOME && <HomeScreen />}
      {route === AppRoute.EDITOR && <EditorScreen />}
      {route === AppRoute.SETTINGS && <SettingsScreen />}
      <ProjectSettingsExportPanel />
    </div>
  );
};

export default App;
