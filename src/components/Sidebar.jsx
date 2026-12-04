import { useStudio } from '../store.jsx';
import ConfigPanel from './panels/ConfigPanel.jsx';
import AssetsPanel from './panels/AssetsPanel.jsx';
import CoverPanel from './panels/CoverPanel.jsx';
import LogsPanel from './panels/LogsPanel.jsx';
import { cx } from './ui.jsx';

const TABS = [
  { id: 'config', label: 'Config' },
  { id: 'assets', label: 'Assets' },
  { id: 'cover', label: 'Cover' },
  { id: 'logs', label: 'Logs' },
];

export default function Sidebar() {
  const { sidebarTab, setSidebarTab } = useStudio();

  return (
    <aside className="w-full lg:w-[360px] xl:w-[404px] shrink-0 flex flex-col border-t lg:border-t-0 lg:border-l border-line bg-surface min-h-0">
      <div className="flex items-center gap-6 px-4 h-11 border-b border-line shrink-0">
        {TABS.map((tab) => {
          const active = sidebarTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSidebarTab(tab.id)}
              className={cx(
                'relative h-11 text-[11.5px] font-medium tracking-[-0.01em] transition-colors',
                active ? 'text-ink' : 'text-ink-faint hover:text-ink',
              )}
            >
              {tab.label}
              <span
                className={cx(
                  'absolute left-0 right-0 -bottom-px h-[2px] rounded-full transition-colors',
                  active ? 'bg-accent' : 'bg-transparent',
                )}
              />
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
        {sidebarTab === 'config' && <ConfigPanel />}
        {sidebarTab === 'assets' && <AssetsPanel />}
        {sidebarTab === 'cover' && <CoverPanel />}
        {sidebarTab === 'logs' && <LogsPanel />}
      </div>
    </aside>
  );
}
