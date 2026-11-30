import './styles.css';

export type SelectionRect = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
};

export type SelectionState = 'idle' | 'selecting' | 'processing';

export class SelectionBox {
  readonly #element: HTMLDivElement;

  #mouseX = 0;
  #mouseY = 0;

  #startX = 0;
  #startY = 0;
  #currentX = 0;
  #currentY = 0;

  state: SelectionState = 'idle';

  readonly #selectCallbacks: (() => void)[] = [];
  readonly #escapeCallbacks: (() => void)[] = [];

  constructor() {
    this.#element = document.createElement('div');
    this.#element.id = 'browser-hackz-selection-box';

    document.addEventListener('mousemove', event => {
      this.#mouseX = event.clientX;
      this.#mouseY = event.clientY;

      if (this.state === 'selecting') {
        this.#currentX = this.#mouseX;
        this.#currentY = this.#mouseY;

        this.#draw();
      }
    });

    document.addEventListener('mousedown', event => {
      if (this.state === 'selecting' && event.button === 0) {
        this.#lock();
      }
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && this.state === 'selecting') {
        this.hide();
        this.#escapeCallbacks.forEach(fn => fn());
      }
    });
  }

  get startX() {
    return this.#startX;
  }
  get startY() {
    return this.#startY;
  }
  get currentX() {
    return this.#currentX;
  }
  get currentY() {
    return this.#currentY;
  }

  rect(): SelectionRect {
    const left = Math.min(this.#startX, this.#currentX);
    const top = Math.min(this.#startY, this.#currentY);
    const width = Math.abs(this.#currentX - this.#startX);
    const height = Math.abs(this.#currentY - this.#startY);

    return {
      left,
      right: left + width,
      top,
      bottom: top + height,
      width,
      height,
    };
  }

  #draw() {
    const rect = this.rect();

    this.#element.style.left = `${rect.left}px`;
    this.#element.style.top = `${rect.top}px`;
    this.#element.style.width = `${rect.width}px`;
    this.#element.style.height = `${rect.height}px`;
  }

  #lock() {
    this.state = 'processing';

    this.#element.classList.add('browser-hackz-animation');
    this.#selectCallbacks.forEach(fn => fn());
  }

  show(preserveSelection: boolean = false): this {
    this.hide();

    if (preserveSelection) {
      this.#lock();
    } else {
      this.state = 'selecting';
      this.#startX = this.#mouseX;
      this.#startY = this.#mouseY;
      this.#currentX = this.#mouseX;
      this.#currentY = this.#mouseY;
    }

    this.#draw();
    document.body.append(this.#element);

    return this;
  }

  hide(): this {
    if (this.state === 'idle') return this;

    this.state = 'idle';
    this.#element.classList.remove('browser-hackz-animation');
    this.#element.remove();

    return this;
  }

  onSelect(callback: () => void): this {
    this.#selectCallbacks.push(callback);

    return this;
  }

  onEscape(callback: () => void): this {
    this.#escapeCallbacks.push(callback);

    return this;
  }
}
