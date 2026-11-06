// -family="🏆🎛️"
import catalog from './catalog.json';
import text from './text.json';
import { api_base, maximum_photo_bytes } from './constants';
import { TrophyEditorModel } from './model';
import { crop_image, render_portrait } from './portrait';
import { trophy_svg } from './art';
import type { TrophyOrder } from './types';

export class TrophyEditorController {
  private readonly model = new TrophyEditorModel();
  private readonly abort = new AbortController();
  private disposed = false;
  private generation = 0;
  private photo_generation = 0;
  private camera_generation = 0;
  private stream?: MediaStream;
  private photo?: HTMLImageElement;
  private claude?: HTMLImageElement;
  private trophy?: HTMLImageElement;
  private timer?: ReturnType<typeof setTimeout>;
  private attempts = 0;
  private coupon = '';
  private redeeming = false;
  private readonly status: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  constructor(private readonly root: HTMLElement) {
    this.status = root.querySelector('[data-editor-status]')!;
    this.canvas = root.querySelector('[data-portrait]')!;
    root.querySelector('form')!.addEventListener('submit', this.submit_coupon);
    root.addEventListener('click', this.click);
    root.addEventListener('input', this.input);
    root.querySelector('[data-photo]')!.addEventListener('change', this.upload);
    const id = new URLSearchParams(location.search).get('id') || '';
    if (id) {
      root.querySelector<HTMLInputElement>('#portrait-coupon')!.value = id;
      this.coupon = id;
      void this.load();
    }
  }
  dispose(): void {
    this.disposed = true;
    this.generation++;
    this.photo_generation++;
    this.abort.abort();
    clearTimeout(this.timer);
    this.stop_camera();
    this.root
      .querySelector('form')!
      .removeEventListener('submit', this.submit_coupon);
    this.root.removeEventListener('click', this.click);
    this.root.removeEventListener('input', this.input);
    this.root
      .querySelector('[data-photo]')!
      .removeEventListener('change', this.upload);
  }
  private section(selector: string, visible: boolean): void {
    this.root.querySelector<HTMLElement>(selector)!.hidden = !visible;
  }
  private readonly submit_coupon = (event: SubmitEvent): void => {
    event.preventDefault();
    this.coupon = this.root
      .querySelector<HTMLInputElement>('#portrait-coupon')!
      .value.trim();
    this.generation++;
    this.attempts = 0;
    clearTimeout(this.timer);
    this.stop_camera();
    void this.load();
  };
  private async request(path: string, post = false): Promise<unknown> {
    const response = await fetch(`${api_base}${path}`, {
      ...(post
        ? {
            method: 'POST',
            body: '{}',
            headers: { 'Content-Type': 'application/json' },
          }
        : {}),
      signal: this.abort.signal,
      cache: 'no-store',
    });
    if (!response.ok) {
      console.error({
        operation: 'trophy_coupon',
        status: response.status,
        request_id: response.headers.get('X-Request-ID'),
      });
      throw new Error('coupon_unavailable');
    }
    return response.json();
  }
  private async load(): Promise<void> {
    const generation = this.generation;
    const id = this.coupon;
    if (!/^[a-f0-9-]{36}$/.test(id)) {
      this.status.textContent = text.coupon_error;
      return;
    }
    this.status.textContent = text.coupon_pending;
    try {
      const order = (await this.request(`/orders/${id}`)) as TrophyOrder;
      if (this.disposed || generation !== this.generation) return;
      if (!Object.hasOwn(catalog, order.tier)) throw new Error('invalid_tier');
      if (!order.coupon_ready) {
        this.status.textContent =
          order.state === 'checkout' ? text.coupon_pending : text.coupon_error;
        if (order.state === 'checkout' && this.attempts++ < 12) {
          this.timer = setTimeout(() => void this.load(), 2500);
        } else if (order.state === 'checkout') {
          this.status.textContent = text.coupon_wait;
        }
        return;
      }
      try {
        sessionStorage.removeItem(
          `claude-trophy-checkout-${order.tier}-${order.physical}`,
        );
      } catch {}
      this.model.restore(order);
      this.section('[data-entry]', false);
      this.section('[data-coupon-ready]', !order.redeemed);
      this.section('[data-physical]', order.physical);
      this.root.querySelector('[data-coupon-code]')!.textContent = id;
      this.status.textContent = '';
      if (order.redeemed) await this.open_editor();
    } catch {
      if (!this.disposed && generation === this.generation) {
        this.status.textContent = text.coupon_error;
      }
    }
  }
  private readonly click = (event: Event): void => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-redeem')) void this.redeem();
    if (button.hasAttribute('data-coupon-download')) this.download_coupon();
    if (button.hasAttribute('data-camera')) void this.start_camera();
    if (button.hasAttribute('data-stop-camera')) this.stop_camera();
    if (button.hasAttribute('data-capture')) void this.capture();
    if (button.hasAttribute('data-download')) void this.download();
  };
  private async redeem(): Promise<void> {
    if (!this.model.order || this.redeeming) return;
    this.redeeming = true;
    const generation = this.generation;
    try {
      await this.request(`/orders/${this.model.order.id}/redeem`, true);
      if (this.disposed || generation !== this.generation) return;
      await this.open_editor();
    } catch {
      if (!this.disposed && generation === this.generation) {
        this.status.textContent = text.coupon_error;
      }
    } finally {
      this.redeeming = false;
    }
  }
  private async image(source: string): Promise<HTMLImageElement> {
    const image = new Image();
    image.src = source;
    await image.decode();
    return image;
  }
  private async open_editor(): Promise<void> {
    const generation = this.generation;
    const order = this.model.order!;
    this.root.querySelector<HTMLInputElement>('[data-name]')!.value =
      this.model.draft.name;
    this.root.querySelector<HTMLTextAreaElement>('[data-skill]')!.value =
      this.model.draft.skill;
    const [claude, trophy] = await Promise.all([
      this.image(this.root.dataset.claudePortrait!),
      this.image(
        'data:image/svg+xml;charset=utf-8,' +
          encodeURIComponent(trophy_svg(order.tier)),
      ),
    ]);
    if (this.disposed || generation !== this.generation) return;
    this.claude = claude;
    this.trophy = trophy;
    this.section('[data-coupon-ready]', false);
    this.section('[data-editor]', true);
    this.status.textContent = '';
    if (this.model.draft.photo) await this.set_photo(this.model.draft.photo);
    this.render();
  }
  private readonly input = (): void => {
    if (!this.model.order) return;
    this.model.draft.name =
      this.root.querySelector<HTMLInputElement>('[data-name]')!.value;
    this.model.draft.skill =
      this.root.querySelector<HTMLTextAreaElement>('[data-skill]')!.value;
    this.model.persist();
    this.render();
  };
  private render(): void {
    if (this.disposed || !this.model.order) return;
    render_portrait({
      canvas: this.canvas,
      claude: this.claude,
      photo: this.photo,
      draft: this.model.draft,
      tier: this.model.order.tier,
      trophy: this.trophy,
    });
    this.root.querySelector<HTMLButtonElement>('[data-download]')!.disabled =
      !this.photo || !this.model.draft.skill.trim();
  }
  private async set_photo(source: string): Promise<void> {
    const owner = this.generation;
    const revision = ++this.photo_generation;
    const photo = await this.image(source);
    if (
      this.disposed ||
      owner !== this.generation ||
      revision !== this.photo_generation
    )
      return;
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 800;
    crop_image(canvas.getContext('2d')!, photo, {
      x: 0,
      y: 0,
      width: 800,
      height: 800,
    });
    const encoded = canvas.toDataURL('image/jpeg', 0.9);
    const decoded = await this.image(encoded);
    if (
      this.disposed ||
      owner !== this.generation ||
      revision !== this.photo_generation
    )
      return;
    this.model.draft.photo = encoded;
    this.photo = decoded;
    this.model.persist();
    this.status.textContent = '';
    this.render();
  }
  private readonly upload = async (): Promise<void> => {
    const input = this.root.querySelector<HTMLInputElement>('[data-photo]')!;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > maximum_photo_bytes
    ) {
      this.status.textContent = text.photo_error;
      return;
    }
    this.stop_camera();
    const url = URL.createObjectURL(file);
    try {
      await this.set_photo(url);
    } catch {
      if (!this.disposed) this.status.textContent = text.photo_error;
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  private async start_camera(): Promise<void> {
    const generation = this.generation;
    this.stop_camera();
    const camera_generation = this.camera_generation;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      if (
        this.disposed ||
        generation !== this.generation ||
        camera_generation !== this.camera_generation
      ) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      this.stream = stream;
      const video = this.root.querySelector<HTMLVideoElement>('[data-video]')!;
      video.srcObject = stream;
      this.section('[data-camera-area]', true);
      await video.play();
    } catch {
      if (
        this.disposed ||
        generation !== this.generation ||
        camera_generation !== this.camera_generation
      )
        return;
      this.stop_camera();
      this.status.textContent = text.camera_error;
    }
  }
  private stop_camera(): void {
    this.camera_generation++;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = undefined;
    const video = this.root.querySelector<HTMLVideoElement>('[data-video]');
    if (video) video.srcObject = null;
    this.section('[data-camera-area]', false);
  }
  private async capture(): Promise<void> {
    const video = this.root.querySelector<HTMLVideoElement>('[data-video]')!;
    if (!video.videoWidth) return;
    const photo = document.createElement('canvas');
    photo.width = 800;
    photo.height = 800;
    crop_image(photo.getContext('2d')!, video, {
      x: 0,
      y: 0,
      width: 800,
      height: 800,
    });
    this.stop_camera();
    try {
      await this.set_photo(photo.toDataURL('image/jpeg', 0.9));
    } catch {
      if (!this.disposed) this.status.textContent = text.photo_error;
    }
  }
  private save_file(blob: Blob, name: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  private download_coupon(): void {
    if (!this.model.order) return;
    this.save_file(
      new Blob(
        [
          text.coupon_document,
          '\n',
          this.model.order.id,
          '\n',
          `${location.origin}/trophy/?id=${this.model.order.id}`,
          '\n',
          text.coupon_instruction,
          '\n',
        ],
        { type: 'text/plain' },
      ),
      'claude-trophy-coupon.txt',
    );
  }
  private async download(): Promise<void> {
    if (!this.photo || !this.model.draft.skill.trim()) {
      this.status.textContent = text.incomplete;
      return;
    }
    const generation = this.generation;
    await document.fonts.ready;
    if (this.disposed || generation !== this.generation) return;
    this.render();
    this.canvas.toBlob((blob) => {
      if (!blob || this.disposed || generation !== this.generation) return;
      this.save_file(blob, `claude-${this.model.order!.tier}-trophy.png`);
      this.status.textContent = text.download_ready;
    }, 'image/png');
  }
}
