import {W,H} from './geometry';

export const backgroundSource = new URL('./assets/poker-pattern.png', import.meta.url).href;
export const BACKGROUND_SIZE = 700;

export default function CanvasBackground() {
 return <g aria-hidden="true">
  <rect width={W} height={H} fill="#080808"/>
  <image href={backgroundSource} width={W} height={H} preserveAspectRatio="xMidYMid slice"/>
 </g>;
}
