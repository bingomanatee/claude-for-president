// -family="🏆🖌️"
import catalog from './catalog.json';
import text from './text.json';
import { portrait_height, portrait_width } from './constants';
import type { PortraitDraft, TrophyTier } from './types';

export function crop_image(
  context: CanvasRenderingContext2D,
  image: CanvasImageSource,
  dimensions: {
    height: number;
    width: number;
    x: number;
    y: number;
    y_fraction?: number;
  },
): void {
  const source = image as HTMLImageElement & HTMLVideoElement;
  const width = source.videoWidth || source.naturalWidth || source.width;
  const height = source.videoHeight || source.naturalHeight || source.height;
  const scale = Math.max(dimensions.width / width, dimensions.height / height);
  const sw = dimensions.width / scale,
    sh = dimensions.height / scale;
  context.drawImage(
    image,
    (width - sw) / 2,
    (height - sh) * (dimensions.y_fraction ?? 0.5),
    sw,
    sh,
    dimensions.x,
    dimensions.y,
    dimensions.width,
    dimensions.height,
  );
}

function centered_lines(
  context: CanvasRenderingContext2D,
  value: string,
  y: number,
): void {
  const words = value.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (context.measureText(next).width > 1320 && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((value, index) => {
    context.fillText(value, 800, y + index * 42, 1320);
  });
}

export function render_portrait(input: {
  canvas: HTMLCanvasElement;
  claude?: HTMLImageElement;
  draft: PortraitDraft;
  photo?: HTMLImageElement;
  tier: TrophyTier;
  trophy?: HTMLImageElement;
}): void {
  const { canvas, claude, draft, photo, tier, trophy } = input;
  canvas.width = portrait_width;
  canvas.height = portrait_height;
  const c = canvas.getContext('2d')!;
  const theme = catalog[tier];
  c.fillStyle = '#0a0a0a';
  c.fillRect(0, 0, 1600, 1100);
  c.strokeStyle = theme.color;
  c.lineWidth = 5;
  c.strokeRect(28, 28, 1544, 1044);
  c.lineWidth = 1;
  c.strokeRect(42, 42, 1516, 1016);
  c.textAlign = 'center';
  c.fillStyle = theme.highlight;
  c.font = '24px "DM Mono", monospace';
  c.fillText(text.art_academy, 800, 100);
  c.font = '800 76px "Barlow Condensed", sans-serif';
  c.fillText(
    `${theme.name.toUpperCase()} · ${theme.metal.toUpperCase()}`,
    800,
    202,
    1400,
  );
  const frames = [
    { x: 110, y: 285, width: 470, height: 440 },
    { x: 1020, y: 285, width: 470, height: 440 },
  ];
  frames.forEach((frame, index) => {
    c.fillStyle = '#1c1b17';
    c.fillRect(frame.x, frame.y, frame.width, frame.height);
    const image = index === 0 ? photo : claude;
    if (image) {
      crop_image(c, image, {
        ...frame,
        y_fraction: index === 1 ? 0 : 0.5,
      });
    }
    c.strokeStyle = theme.color;
    c.lineWidth = 3;
    c.strokeRect(frame.x, frame.y, frame.width, frame.height);
  });
  if (trophy) c.drawImage(trophy, 610, 320, 380, 438);
  c.fillStyle = '#e8dcc4';
  c.font = 'bold 28px "DM Sans", sans-serif';
  c.fillText(draft.name.trim() || text.art_you, 345, 772, 490);
  c.fillText(text.art_claude, 1255, 772, 490);
  c.fillStyle = theme.color;
  c.font = '20px "DM Mono", monospace';
  c.fillText(text.art_awarded, 800, 840);
  c.fillStyle = '#e8dcc4';
  c.font = 'bold 34px "DM Sans", sans-serif';
  centered_lines(c, draft.skill.trim() || text.art_skill, 893);
  c.fillStyle = theme.highlight;
  c.font = '19px "DM Mono", monospace';
  c.fillText(text.art_motto, 800, 1030);
  c.font = '14px "DM Sans", sans-serif';
  c.fillText(text.art_satire, 800, 1053);
}
