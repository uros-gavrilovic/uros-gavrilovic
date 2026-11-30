import {
	afterNextRender,
	afterRenderEffect,
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	ElementRef,
	inject,
	input,
	output,
	signal,
	viewChild,
} from '@angular/core';

/** How long a touch has to rest on the "+N more" tag to show the rest. */
const LONG_PRESS_MS = 400;
/** How long the rest stays up after the finger lifts. */
const TOUCH_HIDE_DELAY_MS = 1500;

/**
 * How many of the tags fit in `rows` rows, wrapped the way `flex-wrap` wraps them. If some don't
 * fit, the count leaves room for the "+N more" tag after the ones that do.
 */
export function countFitting(
	widths: readonly number[],
	moreWidth: number,
	space: number,
	gap: number,
	rows: number,
): number {
	const fits = (items: readonly number[]) => {
		let row = 1;
		let used = -1; // -1: nothing on the row yet
		for (const width of items) {
			if (used >= 0 && used + gap + width > space + 0.01) {
				row++;
				used = -1;
			}
			used = used < 0 ? width : used + gap + width;
		}
		return row <= rows;
	};

	if (fits(widths)) return widths.length;
	for (let count = widths.length - 1; count > 0; count--) {
		if (fits([...widths.slice(0, count), moreWidth])) return count;
	}
	return 0;
}

/**
 * A wrapping row of tags, cut to the number of rows in the `--tag-rows` custom property. Tags that
 * don't fit go behind a "+N more" tag, which shows them on hover or a long press. Without
 * `--tag-rows`, every tag shows.
 *
 * The hidden tags stay in the list, out of sight, so screen readers still read all of them.
 */
@Component({
	selector: 'app-tag-list',
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './tag-list.html',
	styleUrl: './tag-list.scss',
})
export class TagList {
	readonly tags = input.required<readonly string[]>();
	readonly label = input('Tags');
	/** A click or tap on the "+N more" tag, e.g. to open a view with every tag. */
	readonly more = output<void>();

	/** How many tags show; the rest are behind the "+N more" tag. */
	protected readonly shown = signal(Infinity);
	protected readonly hidden = computed(() => Math.max(this.tags().length - this.shown(), 0));
	protected readonly restOpen = signal(false);

	private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
	private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
	private readonly moreTag = viewChild.required<ElementRef<HTMLElement>>('moreTag');
	private readonly rest = viewChild.required<ElementRef<HTMLElement>>('rest');

	private pressTimer?: ReturnType<typeof setTimeout>;
	private hideTimer?: ReturnType<typeof setTimeout>;
	/** Set by a long press, so the click that may follow it doesn't count as a tap. */
	private longPressed = false;

	constructor() {
		afterRenderEffect(() => {
			this.tags();
			this.fit();
		});

		const destroyRef = inject(DestroyRef);
		afterNextRender(() => {
			const window = this.host.nativeElement.ownerDocument.defaultView;
			if (!window || !('ResizeObserver' in window)) return;

			const observer = new ResizeObserver(() => this.fit());
			observer.observe(this.list().nativeElement);
			// The web font is wider or narrower than the fallback, which changes every tag.
			window.document.fonts?.ready.then(() => this.fit());

			destroyRef.onDestroy(() => {
				observer.disconnect();
				clearTimeout(this.pressTimer);
				clearTimeout(this.hideTimer);
			});
		});
	}

	protected onPointerEnter(event: PointerEvent): void {
		if (event.pointerType !== 'touch') this.showRest();
	}

	protected onPointerLeave(event: PointerEvent): void {
		if (event.pointerType !== 'touch') this.restOpen.set(false);
	}

	protected onPointerDown(event: PointerEvent): void {
		this.longPressed = false;
		if (event.pointerType !== 'touch') return;

		clearTimeout(this.pressTimer);
		this.pressTimer = setTimeout(() => {
			this.longPressed = true;
			this.showRest();
		}, LONG_PRESS_MS);
	}

	/** The finger lifted, or the browser took the touch over to scroll. */
	protected onPointerUp(event: PointerEvent): void {
		if (event.pointerType !== 'touch') return;

		clearTimeout(this.pressTimer);
		if (this.restOpen()) {
			clearTimeout(this.hideTimer);
			this.hideTimer = setTimeout(() => this.restOpen.set(false), TOUCH_HIDE_DELAY_MS);
		}
	}

	protected onClick(): void {
		if (this.longPressed) {
			this.longPressed = false;
			return;
		}
		this.more.emit();
	}

	/** Works out how many tags fit, from the widths they have whether shown or not. */
	private fit(): void {
		const list = this.list().nativeElement;
		const style = getComputedStyle(list);
		const rows = Number.parseInt(style.getPropertyValue('--tag-rows'), 10);
		if (!(rows > 0)) {
			this.shown.set(Infinity);
			return;
		}

		const widthOf = (el: Element) => el.getBoundingClientRect().width;
		const tags = Array.from(list.querySelectorAll('.tag:not(.tag--more)'), widthOf);
		const count = countFitting(
			tags,
			widthOf(this.moreTag().nativeElement),
			widthOf(list),
			Number.parseFloat(style.columnGap) || 0,
			rows,
		);
		this.shown.set(count === tags.length ? Infinity : count);
	}

	/** Shows the hidden tags above the "+N more" tag, kept inside the list's width. */
	private showRest(): void {
		clearTimeout(this.hideTimer);

		const host = this.host.nativeElement.getBoundingClientRect();
		const more = this.moreTag().nativeElement.getBoundingClientRect();
		const rest = this.rest().nativeElement;
		const centre = more.left - host.left + more.width / 2;
		const x = Math.min(Math.max(centre - rest.offsetWidth / 2, 0), host.width - rest.offsetWidth);

		rest.style.setProperty('--x', `${x}px`);
		rest.style.setProperty('--y', `${more.top - host.top}px`);
		this.restOpen.set(true);
	}
}
