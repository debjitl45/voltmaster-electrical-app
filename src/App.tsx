import { SearchX } from 'lucide-react';
import { lazy, Suspense, useEffect } from 'react';
import { Layout, type Head } from './components/Layout';
import { Empty, FavBtn } from './components/ui';
import { useRoute } from './lib/router';
import { touch, useStore } from './lib/store';
import { CATS, toolById } from './tools';
import { CalcView } from './views/CalcView';
import { ConvView } from './views/ConvView';
import { Home } from './views/Home';
import { BriefView, GuideView, Industrial } from './views/IndustrialView';
import { ListView } from './views/ListView';
import { PinoutView } from './views/PinoutView';
import { ProjectView, Reports } from './views/Reports';
import { SettingsView } from './views/SettingsView';
import { TableView } from './views/TableView';

const Gallery = import.meta.env.DEV ? lazy(() => import('./views/Gallery')) : null;

const useLook = () => {
  const theme = useStore((s) => s.theme);
  const size = useStore((s) => s.size);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.size = size;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#ffffff' : '#030406');
    void import('./lib/native').then((m) => m.paintBars(theme));
  }, [theme, size]);
};

export const App = () => {
  useLook();
  const route = useRoute();
  const [page, ...rest] = route.split('/');
  const x = page === 't' ? toolById(rest.join('/')) : undefined;
  const project = useStore((s) => (page === 'reports' && rest[0] ? s.projects.find((p) => p.id === rest[0]) : undefined));
  const id = x?.t.id;
  useEffect(() => { if (id) touch(id); }, [id]);

  let tab = page;
  let head: Head | undefined;
  let view;
  if (x) {
    const c = CATS[x.t.cat];
    tab = c.page;
    head = { title: x.t.name, crumb: c.name, from: c.page === 'calc' ? `calc/${x.t.cat}` : c.page, accent: c.accent, right: <FavBtn id={x.t.id} /> };
    view = <><p className="mb-4 text-mute">{x.t.blurb}</p>{x.kind === 'calc' ? <CalcView t={x.t} /> : x.kind === 'conv' ? <ConvView t={x.t} /> : x.kind === 'table' ? <TableView t={x.t} /> : x.kind === 'guide' ? <GuideView key={x.t.id} t={x.t} /> : x.kind === 'brief' ? <BriefView t={x.t} /> : <PinoutView t={x.t} />}</>;
  } else if (page === '') view = <Home />;
  else if (['calc', 'convert', 'tables', 'pinouts'].includes(page)) view = <ListView key={page} page={page} sub={rest[0]} />;
  else if (page === 'industrial') view = <Industrial sub={rest[0]} />;
  else if (page === 'reports' && rest[0]) { head = { title: project?.title || 'Project', crumb: 'Reports', from: 'reports', accent: 'volt' }; view = <ProjectView id={rest[0]} />; } else if (page === 'reports') view = <Reports />;
  else if (page === 'settings') view = <SettingsView />;
  else if (page === 'gallery' && Gallery) view = <Suspense><Gallery /></Suspense>;
  else { tab = ''; view = <Empty icon={SearchX} title="Page not found">Use the menu to go back to the tools.</Empty>; }
  return <Layout route={route} tab={tab} head={head}>{view}</Layout>;
};
