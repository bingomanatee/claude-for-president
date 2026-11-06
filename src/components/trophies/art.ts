// -family="🏆🎨"
import catalog from './catalog.json';
import type { TrophyTier } from './types';

export function trophy_svg(tier: TrophyTier): string {
  const trophy = catalog[tier];
  const diamond = tier === 'diamond';
  const emblem = diamond
    ? '<path d="M86 48H174L194 78L130 142L66 78Z" ' +
      'fill="#e9fcff" stroke="#74b9cf" stroke-width="3"/>' +
      '<path d="M86 48L104 78L130 142L156 78L174 48M66 78H194" ' +
      'fill="none" stroke="#74b9cf" stroke-width="2"/>'
    : '<path d="M130 61L140 86L166 87L146 104L153 130L130 115' +
      'L107 130L114 104L94 87L120 86Z" fill="#fff3cc"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 300">
    <defs><linearGradient id="${tier}-metal" x2="1" y2=".3">
      <stop stop-color="${trophy.color}"/>
      <stop offset=".5" stop-color="${trophy.highlight}"/>
      <stop offset="1" stop-color="${trophy.color}"/>
    </linearGradient></defs>
    <g stroke="${trophy.color}" stroke-width="5" fill="none">
      <path d="M69 68H35V95Q35 143 93 148M191 68H225V95
        Q225 143 167 148"/>
    </g>
    <path d="M65 37H195V103Q195 157 145 176V216H172V236H88V216
      H115V176Q65 157 65 103Z" fill="url(#${tier}-metal)"/>
    <path d="M76 47V102Q76 144 115 161" fill="none"
      stroke="${trophy.highlight}" stroke-width="4" opacity=".7"/>
    ${emblem}
    <path d="M79 236H181L195 261H65Z" fill="${trophy.color}"/>
    <rect x="55" y="260" width="150" height="24" fill="#191918"/>
    <rect x="81" y="265" width="98" height="12"
      fill="${trophy.color}"/>
  </svg>`;
}
