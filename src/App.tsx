import { useState } from 'react';
import {
  Kanban,
  Search,
  Star,
  Bell,
  Share2,
} from 'lucide-react';
import { Board } from './features/kanban/components/Board';
import { Button } from './components/ui/Button';
import { Input } from './components/ui/Input';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isStarred, setIsStarred] = useState(false);
  const [activeMenu, setActiveMenu] = useState<'workspaces' | 'recent' | 'starred' | null>(null);

  const toggleMenu = (menu: 'workspaces' | 'recent' | 'starred') => {
    setActiveMenu((prev) => (prev === menu ? null : menu));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0079bf] font-sans antialiased text-[#172b4d]">
      {/* Primary Navigation Bar */}
      <header className="h-12 bg-[#0052cc] px-4 flex items-center justify-between border-b border-white/10 text-white shrink-0 relative z-40">
        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-2 font-bold text-base tracking-wide select-none whitespace-nowrap">
            <Kanban className="w-5 h-5 text-sky-200" />
            <span>Agile Kanban</span>
          </div>
          <div className="h-4 w-px bg-white/20 hidden sm:block" />
          <nav className="hidden md:flex items-center gap-1">
            {/* Workspaces Menu */}
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleMenu('workspaces')}
                className="text-white hover:bg-white/20 text-xs"
              >
                Workspaces
              </Button>
              {activeMenu === 'workspaces' && (
                <div className="absolute top-9 left-0 w-64 bg-white text-[#172b4d] rounded-lg shadow-2xl border border-slate-200 p-3 z-50">
                  <h4 className="text-xs font-bold text-[#5e6c84] uppercase tracking-wider mb-2">
                    Your Workspaces
                  </h4>
                  <div className="p-2 hover:bg-slate-100 rounded-md cursor-pointer flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                      E
                    </div>
                    <span className="text-sm font-medium">Engineering Hub</span>
                  </div>
                </div>
              )}
            </div>

            {/* Recent Menu */}
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleMenu('recent')}
                className="text-white hover:bg-white/20 text-xs"
              >
                Recent
              </Button>
              {activeMenu === 'recent' && (
                <div className="absolute top-9 left-0 w-64 bg-white text-[#172b4d] rounded-lg shadow-2xl border border-slate-200 p-3 z-50">
                  <h4 className="text-xs font-bold text-[#5e6c84] uppercase tracking-wider mb-2">
                    Recent Boards
                  </h4>
                  <div className="p-2 hover:bg-slate-100 rounded-md cursor-pointer flex items-center justify-between">
                    <span className="text-sm font-medium">Engineering Sprint Board</span>
                    <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-bold">
                      Active
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Starred Menu */}
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleMenu('starred')}
                className="text-white hover:bg-white/20 text-xs"
              >
                Starred {isStarred && '★'}
              </Button>
              {activeMenu === 'starred' && (
                <div className="absolute top-9 left-0 w-64 bg-white text-[#172b4d] rounded-lg shadow-2xl border border-slate-200 p-3 z-50">
                  <h4 className="text-xs font-bold text-[#5e6c84] uppercase tracking-wider mb-2">
                    Starred Boards
                  </h4>
                  {isStarred ? (
                    <div className="p-2 hover:bg-slate-100 rounded-md cursor-pointer flex items-center justify-between">
                      <span className="text-sm font-medium">Engineering Sprint Board</span>
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    </div>
                  ) : (
                    <p className="text-xs text-[#5e6c84] py-2 text-center">
                      No starred boards yet. Click the star icon next to the board title to save it here.
                    </p>
                  )}
                </div>
              )}
            </div>
          </nav>
        </div>

        <div className="flex items-center gap-2 min-w-0">
          <div className="w-44 lg:w-64 min-w-0">
            <Input
              aria-label="Search tasks"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-3.5 h-3.5" />}
              className="h-8 min-w-0 text-xs bg-white/20 border-transparent text-white placeholder-sky-100 focus:bg-white focus:text-[#172b4d] focus:placeholder-gray-400"
            />
          </div>
          <Button variant="ghost" size="icon" aria-label="Notifications" className="text-white hover:bg-white/20 h-8 w-8">
            <Bell className="w-4 h-4" />
          </Button>
          <div className="w-7 h-7 rounded-full bg-sky-200 text-[#0052cc] flex items-center justify-center font-bold text-xs border border-white/40 cursor-pointer select-none">
            JS
          </div>
        </div>
      </header>

      {/* Board Context Header Bar */}
      <div className="h-12 px-4 flex items-center justify-between bg-black/10 backdrop-blur-xs text-white shrink-0 border-b border-white/10">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-lg font-bold tracking-tight">Engineering Sprint Board</h1>
          <button
            type="button"
            onClick={() => setIsStarred(!isStarred)}
            className={`p-1 rounded hover:bg-white/20 transition-colors cursor-pointer ${
              isStarred ? 'text-amber-300' : 'text-white/70'
            }`}
            title="Star Board"
          >
            <Star className="w-4 h-4 fill-current" />
          </button>
          <span className="text-xs bg-white/20 px-2.5 py-1 rounded-md font-medium text-white/90 select-none">
            Workspace Visible
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex -space-x-2 overflow-hidden mr-2">
            <div className="inline-block h-7 w-7 rounded-full ring-2 ring-white/30 bg-indigo-500 text-white flex items-center justify-center text-[10px] font-bold select-none">
              AL
            </div>
            <div className="inline-block h-7 w-7 rounded-full ring-2 ring-white/30 bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold select-none">
              RK
            </div>
            <div className="inline-block h-7 w-7 rounded-full ring-2 ring-white/30 bg-amber-500 text-white flex items-center justify-center text-[10px] font-bold select-none">
              MD
            </div>
          </div>
          <Button
            variant="subtle"
            size="sm"
            className="bg-white/20 hover:bg-white/30 text-white border border-white/20 text-xs"
            leftIcon={<Share2 className="w-3.5 h-3.5" />}
          >
            Share
          </Button>
        </div>
      </div>

      {/* Main Drag-and-Drop Workspace */}
      <main className="flex-1 overflow-hidden" onClick={() => activeMenu && setActiveMenu(null)}>
        <Board searchQuery={searchQuery} />
      </main>
    </div>
  );
}