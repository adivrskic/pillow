/**
 * Icons for the examples, drawn here so the package needs no icon dependency. They carry the same names
 * as Lucide's, and the published example code imports them from lucide-react.
 */
import type { SVGProps } from 'react';

const icon = (d: string) =>
  function ExampleIcon(props: SVGProps<SVGSVGElement>) {
    return (
      <svg viewBox="0 0 24 24" width="1.2em" height="1.2em" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
        <path d={d} />
      </svg>
    );
  };

export const Heart = icon('M12 20s-7.5-4.6-9-9.2C1.9 7.4 4.2 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 3.1 0 5.4 2.9 4.3 6.3C19.500 15.400 12 20 12 20z');
export const House = icon('M4 11l8-7 8 7v8a1.500 1.500 0 0 1-1.500 1.500H15v-6H9v6H5.500A1.500 1.500 0 0 1 4 19z');
export const Dumbbell = icon('M6.500 8v8M3.500 10v4M17.500 8v8M20.500 10v4M6.500 12h11');
export const ChartColumn = icon('M5 20V11M12 20V4M19 20v-6');
export const User = icon('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.8-3.600 3.800-5.500 7.500-5.500s6.700 1.900 7.500 5.500');
export const Bell = icon('M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500a2.200 2.200 0 0 0 4 0');
export const Settings = icon('M4 7h9M17 7h3M4 17h3M11 17h9M15 9.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400zM9 19.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400z');
export const Search = icon('M10.800 17.100a6.300 6.300 0 1 0 0-12.600 6.300 6.300 0 0 0 0 12.600zM15.500 15.500L20 20');
export const Plus = icon('M12 5v14M5 12h14');
export const Trash = icon('M5 7h14M9.500 7V4.500h5V7M7 7l.8 12.500h8.400L17 7M10.500 10.500v5.500M13.500 10.500v5.500');
export const Pencil = icon('M4.500 19.500l1-4L16 5a2.100 2.100 0 0 1 3 3L8.500 18.500z');
export const Copy = icon('M9 9h10.500v10.500H9zM5 15H4.500V4.500H15V5');
export const Share = icon('M12 14.500V4M8 7.500L12 4l4 3.500M6 11.500H5v8.500h14v-8.500h-1');
export const Play = icon('M8 5.500v13l10.500-6.500z');
export const Pause = icon('M9 6v12M15 6v12');
export const SkipBack = icon('M18 6v12l-9-6zM6 6v12');
export const SkipForward = icon('M6 6v12l9-6zM18 6v12');
export const Volume = icon('M4.500 9.500v5H8l4.500 4v-13L8 9.500zM16 9a4.200 4.200 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11');
export const Sun = icon('M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M5.600 18.400l1.100-1.100M17.300 6.700l1.100-1.100');
export const Moon = icon('M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z');
export const Snowflake = icon('M12 3v18M4.200 7.500l15.600 9M4.200 16.500l15.600-9');
export const Wind = icon('M3.500 9h10a2.500 2.500 0 1 0-2.500-2.500M3.500 14h14a2.500 2.500 0 1 1-2.500 2.500');
export const Droplet = icon('M12 3.500s6 6.300 6 10.500a6 6 0 0 1-12 0c0-4.200 6-10.500 6-10.500z');
export const Lightbulb = icon('M9 17.500h6M10 20.500h4M8.500 14.500A5.800 5.800 0 1 1 15.500 14.500c-.6.500-.8 1.300-.8 3H9.300c0-1.700-.2-2.500-.8-3z');
export const Lock = icon('M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3');
export const Mail = icon('M4 6h16v12H4zM4 7l8 6 8-6');
export const Calendar = icon('M4.500 6h15v13.500h-15zM4.500 10h15M8.500 3.500v4M15.500 3.500v4');
export const Star = icon('M12 4l2.500 5.200 5.600.8-4.100 4 1 5.600-5-2.700-5 2.700 1-5.600-4.100-4 5.600-.8z');
export const Ellipsis = icon('M6 12h.01M12 12h.01M18 12h.01');
