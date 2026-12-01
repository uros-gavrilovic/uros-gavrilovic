import { TestBed } from '@angular/core/testing';
import { ThemeToggle } from './theme-toggle';

describe('ThemeToggle', () => {
	afterEach(() => {
		document.cookie = 'theme=; max-age=0; path=/';
		document.documentElement.removeAttribute('data-theme');
	});

	it('should switch the theme, and say which one it switches to', async () => {
		const fixture = TestBed.createComponent(ThemeToggle);
		await fixture.whenStable();
		const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

		// The test environment has no system theme, so the page starts light.
		expect(document.documentElement.getAttribute('data-theme')).toBe('light');
		expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');

		button.click();
		await fixture.whenStable();
		expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
		expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
		expect(button.title).toBe('Switch to light theme');
	});
});
