import React, { useState } from 'react';
import { OrgProvider } from './contexts/OrgContext';
import Layout from './components/Layout';
import CalendarView from './components/CalendarView';
import TaskListView from './components/TaskListView';
import AgendaView from './components/AgendaView';
import OrgEditor from './components/OrgEditor';
import TaskDetailModal from './components/TaskDetailModal';

function App() {
  const [currentView, setCurrentView] = useState('calendar');
  const [showEditor, setShowEditor] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const openTask = (task) => setSelectedTask(task);

  return (
    <OrgProvider>
      <Layout
        currentView={currentView}
        setCurrentView={setCurrentView}
        showEditor={showEditor}
        setShowEditor={setShowEditor}
      >
        {currentView === 'calendar' && <CalendarView openTask={openTask} />}
        {currentView === 'list' && <TaskListView openTask={openTask} />}
        {currentView === 'day-agenda' && <AgendaView viewMode="day" openTask={openTask} />}
        {currentView === 'week-agenda' && <AgendaView viewMode="week-agenda" openTask={openTask} />}
        {currentView === 'week-list' && <AgendaView viewMode="week-list" openTask={openTask} />}
      </Layout>

      {showEditor && (
        <OrgEditor onClose={() => setShowEditor(false)} />
      )}

      {selectedTask && (
        <TaskDetailModal task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
    </OrgProvider>
  );
}

export default App;
