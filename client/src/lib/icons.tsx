import {
  AppWindow, AudioLines, BrainCircuit, Briefcase, Cloud, Code2, Compass, Cpu, Database, FolderArchive, Gamepad2, Globe,
  GraduationCap, MessagesSquare, MonitorCog, Network, Palette, ShieldCheck, Smartphone, Sparkles, Clapperboard,
  Rocket, Layers, Bot, Music, Camera, Server, Terminal, Wrench, BookOpen, type LucideIcon,
} from 'lucide-react';

export const ICONS: Record<string, LucideIcon> = {
  AppWindow, AudioLines, BrainCircuit, Briefcase, Cloud, Code2, Compass, Cpu, Database, FolderArchive, Gamepad2, Globe,
  GraduationCap, MessagesSquare, MonitorCog, Network, Palette, ShieldCheck, Smartphone, Sparkles, Clapperboard,
  Rocket, Layers, Bot, Music, Camera, Server, Terminal, Wrench, BookOpen,
};
export const ICON_NAMES = Object.keys(ICONS);

export function CategoryIcon({ name, className, style }: { name?: string; className?: string; style?: React.CSSProperties }) {
  const I = (name && ICONS[name]) || Sparkles;
  return <I className={className} style={style} />;
}
