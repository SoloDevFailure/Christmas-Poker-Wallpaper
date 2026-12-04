import {CANVAS,W,H} from './geometry';

// Decorations are clipped to the presentation border, beneath labels and tags.
export default function ChristmasBorder() {
 return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" pointerEvents="none">
  <defs><clipPath id="christmas-border"><path clipRule="evenodd" d={`M0 0H${W}V${H}H0Z M${CANVAS.x} ${CANVAS.y}V${CANVAS.y+CANVAS.height}H${CANVAS.x+CANVAS.width}V${CANVAS.y}Z`}/></clipPath></defs>
  <g clipPath="url(#christmas-border)">
   <path d="M0 3H1920M0 1077H1920M3 0V1080M1917 0V1080" stroke="#ac8747" strokeWidth="2" fill="none"/>
   {[0,1].map(side=><g key={side} transform={side?'translate(1920 1080) rotate(180)':undefined}>
    <path d="M10 160 Q48 300 16 470 M10 620 Q48 760 16 920" fill="none" stroke="#496646" strokeWidth="3"/>
    {Array.from({length:26},(_,i)=>{const y=170+i*28;return <g key={i} transform={`translate(22 ${y})`}>
     <path d="M0 10L-16 -9M1 8L20 -7M0 17L-19 1M1 16L24 2" stroke={i%2?'#365d43':'#244a36'} strokeWidth="3" strokeLinecap="round"/>
     {i%4===0&&<><circle cx="17" cy="9" r="5" fill="#b6323d"/><circle cx="25" cy="14" r="4" fill="#d14a47"/></>}
     {i%4===2&&<circle cx="7" cy="6" r="3.5" fill="#ffdfa0" stroke="#ae8440" strokeWidth="2"/>}
    </g>})}
    {[215,420,680,885].map((y,i)=><g key={y} transform={`translate(63 ${y})`}>
     <path d="M0 -30V-9" stroke="#bb9858"/><rect x="-4" y="-10" width="8" height="5" rx="1" fill="#d6b56a"/>
     <circle r="12" cy="7" fill={i%2?'#c6a25c':'#a52b39'} stroke="#e1bd76" strokeWidth="1"/>
     <path d="M-6 2Q-9 7 -6 12" fill="none" stroke="#fff1c2" strokeOpacity=".55" strokeWidth="2"/>
    </g>)}
   </g>)}
   {[190,820,1075,1715].map(x=><g key={x} transform={`translate(${x} 22)`}><path d="M-20 0L-5 -8 0 0 5 -8 20 0 5 8 0 0-5 8Z" fill="#a6323c" stroke="#cda764"/><circle r="3" fill="#e6cc89"/></g>)}
  </g>
 </svg>;
}
