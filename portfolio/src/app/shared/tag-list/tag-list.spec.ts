import { TestBed } from '@angular/core/testing';
import { countFitting, TagList } from './tag-list';

describe('countFitting', () => {
	it('should keep every tag when they all fit', () => {
		// 50 + 10 + 50 + 10 + 50 = 170 of 200
		expect(countFitting([50, 50, 50], 40, 200, 10, 1)).toBe(3);
	});

	it('should count a row that ends exactly at the edge as fitting', () => {
		expect(countFitting([95, 95], 40, 200, 10, 1)).toBe(2);
	});

	it('should leave room for the "+N more" tag when the tags overflow', () => {
		// Two 80s fill a row (170), but the "+N more" tag doesn't fit beside them, so one is left.
		expect(countFitting([80, 80, 80, 80], 40, 200, 10, 1)).toBe(1);
	});

	it('should fill every row it is given', () => {
		// Rows: [80, 80] and [80, +N].
		expect(countFitting([80, 80, 80, 80, 80], 40, 200, 10, 2)).toBe(3);
	});

	it('should give a tag wider than the row a row of its own', () => {
		expect(countFitting([250], 40, 200, 10, 1)).toBe(1);
		expect(countFitting([250, 50], 40, 200, 10, 1)).toBe(0);
	});
});

describe('TagList', () => {
	const tags = ['Java', 'Spring Boot', 'Kafka'];

	afterEach(() => vi.useRealTimers());

	async function render() {
		const fixture = TestBed.createComponent(TagList);
		fixture.componentRef.setInput('tags', tags);
		fixture.componentRef.setInput('label', 'Built with');
		await fixture.whenStable();
		return fixture;
	}

	it('should list every tag for screen readers, and keep the "+N more" tag from them', async () => {
		const list: HTMLElement = (await render()).nativeElement.querySelector('ul');

		expect(list.getAttribute('aria-label')).toBe('Built with');
		const read = list.querySelectorAll('li:not([aria-hidden="true"])');
		expect(Array.from(read, (li) => li.textContent!.trim())).toEqual(tags);
	});

	it('should report a click on the "+N more" tag, but not the one that ends a long press', async () => {
		const fixture = await render();
		const more: HTMLElement = fixture.nativeElement.querySelector('.tag--more');
		const clicks = vi.fn();
		fixture.componentInstance.more.subscribe(clicks);

		vi.useFakeTimers();
		more.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' }));
		vi.advanceTimersByTime(500);
		more.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch' }));
		more.click();
		expect(clicks).not.toHaveBeenCalled();

		more.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' }));
		more.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch' }));
		more.click();
		expect(clicks).toHaveBeenCalledTimes(1);
	});
});
