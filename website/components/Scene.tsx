/** Flat poster landscapes, used until real photographs are uploaded in the admin panel. */
const Pine = ({ x, y, s = 1, c }: { x: number; y: number; s?: number; c: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} fill={c} d="M0-70 12-46H6l12 20h-7L25 0H3v9h-6V0h-22l14-26h-7L-6-46h-6z" />
);
const row = (pts: [number, number, number][], c: string) => pts.map(([x, y, s]) => <Pine key={x} x={x} y={y} s={s} c={c} />);

function Dal() {
  return (
    <>
      <path fill="#f9dcae" d="M0 0h1200v600H0z" /><path fill="#fbe9c9" d="M0 0h1200v130Q600 210 0 120z" /><circle cx="905" cy="170" r="46" fill="#fff6e0" />
      <path fill="#b9cfc9" d="M0 300 120 210l70 45 130-120 95 90 80-50 150 125 110-95 120 70 130-115 100 95 95-60v220H0z" />
      <path fill="#f4f8f7" d="m320 135 48 46-28-6-20 18-22-14-24 2zM1005 160l46 44-26-8-18 16-22-16-28 6z" />
      <path fill="#6f9c95" d="M0 335 150 268l130 50 150-62 140 66 170-58 150 58 160-54 150 50v110H0z" />
      <path fill="#3b706b" d="M0 372 200 340l220 24 260-30 230 30 290-28v60H0z" />
      <path fill="#1b5a58" d="M0 388h1200v212H0z" />
      <path fill="#2b6f6b" d="M0 388h1200v18H0zM60 430h260v5H60zM820 424h300v5H820zM420 462h180v5H420zM0 500h210v5H0zM940 486h260v5H940zM300 560h330v5H300z" />
      <path fill="#f9dcae" d="M850 392h110v4H850zM868 402h74v3h-74z" />
      <g fill="#24504d">{[40, 75, 112, 1010, 1050, 1088, 1130].map((x, i) => <path key={x} d={`M${x} 390q-11-${48 + (i % 3) * 12} 0-${78 + (i % 3) * 14} 11 ${30 + (i % 3) * 8} 0 ${78 + (i % 3) * 14}z`} />)}</g>
      <g transform="translate(110 -14)"><g className="boat">
        <path fill="#10302f" opacity=".35" d="M640 516h400l-40 14H690z" />
        <path fill="#7a3a1c" d="M610 470q50 34 120 34h190q80 0 140-46-34 60-126 62H730q-86 0-120-50z" />
        <path fill="#ffc52e" d="M722 500h206v7H722z" />
        <path fill="#5b2a14" d="M742 418h6v84h-6zM812 418h6v84h-6zM906 418h6v84h-6z" />
        <path fill="#d00000" d="M748 470h158v32H748z" /><path fill="#ffe6a3" d="M756 462h60v14h-60zM838 462h60v14h-60z" />
        <path fill="#ffc52e" d="M724 420q104-34 206 0l8 16H716z" />
        <path fill="#d00000" d="M716 436h222v5q-9 10-18.500 0-9 10-18.500 0-9 10-18.500 0-9 10-18.500 0-9 10-18.500 0-9 10-18.500 0-9 10-18.500 0-9 10-18.500 0-9 10-18.500 0-9 10-18.500 0-9 10-18.500 0-9 10-18.500 0z" />
        <path fill="#10302f" d="M676 440q14-6 20 8l8 48h-38zM684 416a10 10 0 1 1 0 20 10 10 0 0 1 0-20z" /><path stroke="#5b2a14" strokeWidth="5" d="m700 456-46 76" /><path fill="#5b2a14" d="M657 520q12 12-6 30-14-18-4-34z" />
      </g></g>
    </>
  );
}
function Gulmarg() {
  return (
    <>
      <path fill="#bfe0ea" d="M0 0h1200v600H0z" /><path fill="#dcf0f4" d="M0 0h1200v120Q600 200 0 90z" />
      <path fill="#8fb6c4" d="M0 330 190 150l120 90L520 70l190 170 130-80 180 130 180-110v240H0z" />
      <path fill="#fff" d="m520 70 120 107-50-10-34 34-40-30-52 26-30-28zM190 150l70 52-34-4-28 22-36-22-30 8zM840 160l74 54-42-8-26 20-44-24z" />
      <path fill="#e9f3f5" d="M0 380q200-90 420-40t420-20 360-10v290H0z" />
      <g>{row([[70, 400, 1], [120, 412, 1.25], [180, 400, .95], [1000, 388, 1], [1050, 400, 1.3], [1110, 392, 1.1], [1160, 404, 1.4]], "#1f5148")}</g>
      <path fill="#fff" d="M0 440q300-60 620-10t580-20v190H0z" /><path fill="#d3e6ea" d="M120 500q220-34 430 0-220 12-430 0zM700 540q200-30 400-4-190 18-400 4z" />
      <path stroke="#10302f" strokeWidth="4" fill="none" d="M0 330 1200 90" /><path fill="#10302f" d="M596 212h12v240h-12zM574 206h56v10h-56z" />
      {[[270, 276], [820, 166]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><path fill="#10302f" d="M-2-1h5v26h-5z" /><rect x="-34" y="24" width="68" height="56" rx="13" fill="#d00000" /><path fill="#fbe9c9" d="M-24 34h21v22h-21zM3 34h21v22H3z" /></g>)}
      <g>{row([[330, 490, 1.5], [390, 505, 1.8], [890, 500, 1.6]], "#10302f")}</g>
    </>
  );
}
function Pahalgam() {
  return (
    <>
      <path fill="#cfe6df" d="M0 0h1200v600H0z" /><circle cx="250" cy="130" r="42" fill="#fff3cf" />
      <path fill="#94b9b4" d="m0 300 210-160 150 110L560 90l200 170 170-120 270 180v280H0z" /><path fill="#fff" d="m560 90 76 64-36-6-30 24-34-20-34 14z" />
      <path fill="#4f8a6d" d="M0 330q240-110 470 60L620 600H0z" /><path fill="#3c755c" d="M1200 280q-260-20-470 120L560 600h640z" />
      <path fill="#d9eef0" d="M566 372q76 30 14 74-90 62-10 154h300q-190-80-120-140 70-52-60-92z" /><path fill="#9ccbd0" d="M600 402q34 20 4 46-60 52-10 152h40q-40-90 20-142 46-34-10-62z" />
      <g>{row([[60, 420, 1.3], [130, 400, 1.1], [200, 440, 1.5], [290, 430, 1.2], [370, 480, 1.6]], "#1c4a3d")}{row([[880, 410, 1.2], [960, 390, 1.1], [1030, 430, 1.6], [1120, 410, 1.4]], "#143d33")}</g>
      <path fill="#d00000" d="m420 540 46-44 46 44z" /><path fill="#fbe9c9" d="M430 540h72v30h-72z" /><path fill="#10302f" d="M458 546h16v24h-16z" />
    </>
  );
}
function Sonmarg() {
  return (
    <>
      <path fill="#f6e3bd" d="M0 0h1200v600H0z" />
      <path fill="#7fa3a6" d="m0 320 160-190 90 80L430 50l130 150 90-70 150 130L960 90l240 220v290H0z" />
      <path fill="#fff" d="m430 50 84 97-40-8-20 50-36-56-52 34-26-38zM160 130l54 48-30 4-24 30-24-40-26 18zM960 90l80 74-46-6-22 46-38-44-34 16z" />
      <path fill="#577f7c" d="M0 390q260-90 560-10t640-40v260H0z" /><path fill="#e0ad3a" d="M0 440q320-70 640-6t560-24v190H0z" />
      <path fill="#c98f22" d="M0 500q260-30 480 14T760 600H0z" /><path fill="#cfe7ea" d="M1200 440q-300 8-410 60t-250 100h260q70-70 190-94t210-22z" />
      <g>{row([[90, 420, 1], [140, 430, 1.3], [1020, 420, 1.1], [1080, 430, 1.4], [1140, 424, 1.1]], "#1f5148")}</g>
      <g fill="#fff">{[[250, 540], [300, 552], [340, 534], [196, 556]].map(([x, y]) => <path key={x} d={`M${x} ${y}q14-16 30 0v12h-4v8h-4v-8h-14v8h-4v-8h-4z`} />)}</g>
    </>
  );
}
const ART: Record<string, () => React.ReactElement> = { dal: Dal, gulmarg: Gulmarg, pahalgam: Pahalgam, sonmarg: Sonmarg };

export function Scene({ art, image, alt = "", className = "", position = art === "dal" ? "xMidYMax" : "xMidYMid" }: { art: string; image?: string; alt?: string; className?: string; position?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (image) return <img src={image} alt={alt} loading="lazy" className={`object-cover object-[50%_70%] ${className}`} />;
  const Art = ART[art] ?? Dal;
  return <svg viewBox="0 0 1200 600" preserveAspectRatio={`${position} slice`} className={className} aria-hidden="true"><Art /></svg>;
}
