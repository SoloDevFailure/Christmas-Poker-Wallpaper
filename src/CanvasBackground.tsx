import {useId} from 'react';
import {W,H} from './geometry';

export const backgroundSource = new URL('./assets/poker-pattern.png', import.meta.url).href;
export const BACKGROUND_TILE = 700;

export default function CanvasBackground() {
 const id = 'poker-' + useId().replace(/:/g,'');
 return <g aria-hidden="true">
  <defs><pattern id={id} width={BACKGROUND_TILE} height={BACKGROUND_TILE} patternUnits="userSpaceOnUse"><image href={backgroundSource} width={BACKGROUND_TILE} height={BACKGROUND_TILE}/></pattern></defs>
  <rect width={W} height={H} fill="#080808"/>
  <rect width={W} height={H} fill={`url(#${id})`}/>
 </g>;
}
