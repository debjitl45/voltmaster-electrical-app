import { Building2, Info, Moon, Palette, SlidersHorizontal, Sun } from 'lucide-react';
import { StdForm } from '../components/StdPicker';
import { Card } from '../components/ui';
import { setState, useStore, type State } from '../lib/store';
import { TOOLS } from '../tools';
import { CompanyForm } from './Reports';

export const ThemeSwitch = () => {
  const theme = useStore((s) => s.theme);
  return <div className="grid grid-cols-2 border border-line2" role="group" aria-label="Theme">{([['dark', 'Dark', Moon], ['light', 'Light', Sun]] as const).map(([id, l, I]) => <button key={id} type="button" aria-pressed={theme === id} onClick={() => setState({ theme: id })} className={`flex min-h-11 items-center justify-center gap-2 font-display text-lg font-bold uppercase tracking-wide ${theme === id ? 'bg-asoft text-a' : 'text-mute hover:text-ink'}`}><I size={17} aria-hidden />{l}</button>)}</div>;
};
const SIZES: [State['size'], string][] = [['normal', 'Normal'], ['large', 'Large'], ['xlarge', 'Extra large']];

export const SettingsView = () => {
  const size = useStore((s) => s.size);
  return (
    <div>
      <h1 className="text-4xl font-bold uppercase tracking-wide">Settings</h1>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-2">
        <div className="grid gap-4">
          <Card title="Look" icon={Palette}>
            <p className="mb-2 text-mute">Light is easier to read in the sun.</p><ThemeSwitch />
            <p className="mb-2 mt-4 text-mute">Text size</p>
            <div className="grid grid-cols-3 border border-line2" role="group" aria-label="Text size">{SIZES.map(([id, l], i) => <button key={id} type="button" aria-pressed={size === id} onClick={() => setState({ size: id })} className={`min-h-12 px-1 font-semibold leading-tight ${['text-sm', 'text-base', 'text-lg'][i]} ${size === id ? 'bg-asoft text-a' : 'text-mute hover:text-ink'}`}>{l}</button>)}</div>
          </Card>
          <Card title="Standard and supply" icon={SlidersHorizontal}><StdForm /></Card>
        </div>
        <div className="grid gap-4">
          <Card title="Your details for reports" icon={Building2}><CompanyForm /></Card>
          <Card title="About the data" icon={Info}>
            <div className="grid gap-3 leading-relaxed text-mute">
              <p>VoltMaster has {TOOLS.length} tools. Everything is stored on this device. Nothing is sent anywhere.</p>
              <p><strong className="text-ink">Checked against published copies:</strong> NEC table 310.16 with its correction factors; most of NEC 430.250; the IEC cable ratings for methods A1, A2, C, E and F, and B1 and B2 up to 120 mm²; the IEC temperature, grouping and K factors.</p>
              <p><strong className="text-ink">Not yet checked against the standard:</strong> IEC B1 and B2 above 120 mm² and method D1; NEC 430.248, 250.122 and chapter 9; CEC sizes above 2 AWG; busbar ratings; motor efficiency classes and IEC motor currents; wire and conduit diameters; most of the other reference tables and most pinouts. Compare these with your own copy or the maker’s data sheet before you rely on them.</p>
              <p>Use the results to plan and to check your work. The current standard, local rules and a qualified person always have the last word.</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
