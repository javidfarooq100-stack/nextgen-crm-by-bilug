/** Side-view drawings, shown until a photograph is uploaded. */
export function VehicleArt({ slug, image, name, className = "" }: { slug: string; image?: string; name: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (image) return <img src={image} alt={name} loading="lazy" className={`object-cover ${className}`} />;
  const van = /tempo|urbania/.test(slug), mpv = /ertiga|innova|crysta/.test(slug);
  return (
    <svg viewBox="0 0 240 110" className={className} aria-hidden="true">
      {van ? <><path fill="#f4f8f7" stroke="#10302f" strokeWidth="3" d="M14 28q0-10 10-10h160q14 0 22 16l14 26q6 4 6 12v14H14z" /><path fill="#1b5a58" d="M24 28h26v24H24zM56 28h30v24H56zM92 28h30v24H92zM128 28h30v24h-30zM166 28h18q8 0 13 10l8 14h-39z" /><path fill="#ffc52e" d="M14 62h210v7H14z" /></>
        : mpv ? <><path fill="#f4f8f7" stroke="#10302f" strokeWidth="3" d="M16 54q2-28 24-32h80q20 2 40 28l46 8q14 4 14 16v12H16z" /><path fill="#1b5a58" d="M28 50q3-18 18-20h22v20zM74 30h28v20H74zM108 30h12q14 2 26 20h-38z" /><path fill="#ffc52e" d="M18 62h200v5H18z" /></>
          : <><path fill="#f4f8f7" stroke="#10302f" strokeWidth="3" d="M12 62q2-10 18-12l22-22q6-6 18-6h44q14 0 28 14l20 16 44 8q14 4 14 14v12H12z" /><path fill="#1b5a58" d="M56 48 70 32q3-4 9-4h17v20zM102 28h12q10 0 20 10l12 10h-44z" /><path fill="#ffc52e" d="M14 66h204v5H14z" /></>}
      {(van ? [56, 186] : [58, 178]).map((x) => <g key={x}><circle cx={x} cy="87" r="16" fill="#10302f" /><circle cx={x} cy="87" r="7" fill="#dce8e5" /></g>)}
    </svg>
  );
}
