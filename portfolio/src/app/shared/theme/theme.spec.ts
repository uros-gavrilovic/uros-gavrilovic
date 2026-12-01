import { TestBed } from '@angular/core/testing';
import { Theme } from './theme';

describe('Theme', () => {
	const original = window.matchMedia;

	/** Pretends the system is set to the dark theme or not; `set` changes it, as the OS would. */
	function stubSystem(dark: boolean) {
		const listeners = new Set<(event: MediaQueryListEvent) => void>();
		const query = {
			matches: dark,
			addEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) =>
				listeners.add(listener),
			removeEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) =>
				listeners.delete(listener),
		};
		window.matchMedia = ((media: string) =>
			media.includes('prefers-color-scheme') ? query : { matches: false }) as typeof matchMedia;
		return {
			set(dark: boolean) {
				query.matches = dark;
				for (const listener of listeners) listener({ matches: dark } as MediaQueryListEvent);
			},
		};
	}

	function create(): Theme {
		const theme = TestBed.inject(Theme);
		TestBed.tick();
		return theme;
	}

	const pageTheme = () => document.documentElement.getAttribute('data-theme');

	afterEach(() => {
		window.matchMedia = original;
		document.cookie = 'theme=; max-age=0; path=/';
		document.documentElement.removeAttribute('data-theme');
	});

	it("should follow the system's theme until one is picked", () => {
		const system = stubSystem(true);
		const theme = create();
		expect(theme.current()).toBe('dark');
		expect(pageTheme()).toBe('dark');

		system.set(false);
		TestBed.tick();
		expect(theme.current()).toBe('light');
		expect(pageTheme()).toBe('light');
	});

	it('should switch to the other theme and keep it in a cookie', () => {
		stubSystem(false);
		const theme = create();

		theme.toggle();
		expect(theme.current()).toBe('dark');
		expect(pageTheme()).toBe('dark');
		expect(document.cookie).toContain('theme=dark');

		theme.toggle();
		expect(theme.current()).toBe('light');
		expect(document.cookie).toContain('theme=light');
	});

	it('should keep the picked theme when the system changes', () => {
		const system = stubSystem(false);
		const theme = create();
		theme.toggle();

		system.set(true);
		system.set(false);
		TestBed.tick();
		expect(theme.current()).toBe('dark');
	});

	it("should start with the theme kept in the cookie, over the system's", () => {
		stubSystem(true);
		document.cookie = 'theme=light; path=/';
		expect(create().current()).toBe('light');
	});

	it("should ignore a cookie it didn't write", () => {
		stubSystem(true);
		document.cookie = 'theme=sepia; path=/';
		expect(create().current()).toBe('dark');
	});
});
