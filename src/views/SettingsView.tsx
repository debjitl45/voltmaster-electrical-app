import { Building2, ExternalLink, Info, Moon, Palette, ShieldCheck, SlidersHorizontal, Sun } from 'lucide-react';
import { StdForm } from '../components/StdPicker';
import { Card } from '../components/ui';
import { setState, useStore, type State } from '../lib/store';
import { TOOLS } from '../tools';
import { CompanyForm } from './Reports';

export const ThemeSwitch = () => {
  const theme = useStore((s) => s.theme);
  return <div className="grid grid-cols-2 border border-line2" role="group" aria-label="Theme">{([['dark', 'Dark', Moon], ['light', 'Light', Sun]] as const).map(([id, l, I]) => <button key={id} type="button" aria-pressed={theme === id} onClick={() => setState({ theme: id })} className={`flex min-h-11 items-center justify-center gap-2 font-display text-lg font-bold uppercase tracking-wide ${theme === id ? 'bg-asoft text-a' : 'text-mute hover:text-ink'}`}><I size={17} aria-hidden />{l}</button>)}</div>;
};
const PRIVACY_URL = 'https://github.com/debjitl45/voltmaster-electrical-app/blob/main/docs/PRIVACY.md';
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
          <Card title="Privacy" icon={ShieldCheck}>
            <p className="leading-relaxed text-mute">VoltMaster does not send what you enter to anyone. It has no account, no ads and no tracking. A report leaves your device only when you share it.</p>
            <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-a underline underline-offset-4">Read the privacy policy<ExternalLink size={16} aria-hidden /></a>
            <p className="text-sm text-mute">Opens in your browser and needs internet.</p>
          </Card>
          <Card title="About the data" icon={Info}>
            <div className="grid gap-3 leading-relaxed text-mute">
              <p>VoltMaster has {TOOLS.length} tools: calculations, converters, tables, pinouts and equipment guides.</p>
              <p><strong className="text-ink">Checked against published copies:</strong> NEC table 310.16 with its correction factors; most of NEC 430.250; the IEC cable ratings for methods A1, A2, C, E and F, and B1 and B2 up to 120 mm²; the IEC temperature, grouping and K factors.</p>
              <p><strong className="text-ink">Not yet checked against the standard:</strong> IEC B1 and B2 above 120 mm² and method D1; NEC 430.248, 250.122 and chapter 9; CEC sizes above 2 AWG; busbar ratings; motor efficiency classes and IEC motor currents; wire and conduit diameters; most of the other reference tables and most pinouts. Compare these with your own copy or the maker’s data sheet before you rely on them.</p>
              <p><strong className="text-ink">Industrial guides, checked:</strong> high-voltage insulation levels and trip coil limits (IS/IEC 62271-1), MCCB trip limits (IS/IEC 60947-2), ELCB trip times (IS 12640-1), MCB overload limits (IEC 60898-1), and the example times, gas pressures and service intervals (two ABB manuals). Also the care plans for transformers and motors (IS 10028-3, IS 900), the oil strength limit (IS 1866), the relay curves, the five safety rules, the limits for contactor coils, the waiting time and insulation test of an ABB drive, the discharge rule for capacitors, the test runs of generators, and the charging voltages of batteries.</p>
              <p><strong className="text-ink">Industrial guides, from general knowledge:</strong> B, C and D trip ranges, motor breaker trip classes, usual current and breaking ranges, low-voltage insulation limits, the 0.3 s time step between relays, capacitor fuses and harmonics limits, the placing of surge arresters, the engine and first-aid advice, and values marked as usual or typical. Protection settings are examples. The pictures are computer-made, not photos.</p>
              <p>Use the results to plan and to check your work. The current standard, local rules and a qualified person always have the last word.</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
