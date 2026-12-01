import { computed, DestroyRef, DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';

export type ThemeName = 'light' | 'dark';

/** The cookie that keeps a visitor's choice. index.html reads it too, before the page first paints. */
const COOKIE = 'theme';
const COOKIE_PATTERN = new RegExp(`(?:^|;\\s*)${COOKIE}=(light|dark)(?:;|$)`);
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/**
 * The page's colour theme: the system's, until the visitor picks one with `toggle()`. Their choice
 * is kept in a cookie for their next visit.
 *
 * The theme is the `data-theme` attribute on <html>, which picks the palette (see styles.scss).
 * index.html sets it before the page first paints, so it never flashes the other theme first.
 */
@Injectable({ providedIn: 'root' })
export class Theme {
	private readonly document = inject(DOCUMENT);

	/** The theme the visitor picked, or null while they haven't and the system's applies. */
	private readonly chosen = signal<ThemeName | null>(this.readCookie());
	private readonly systemDark = signal(false);

	/** The theme on screen. */
	readonly current = computed<ThemeName>(
		() => this.chosen() ?? (this.systemDark() ? 'dark' : 'light'),
	);

	constructor() {
		const query = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
		if (query) {
			this.systemDark.set(query.matches);
			const onChange = (event: MediaQueryListEvent) => this.systemDark.set(event.matches);
			query.addEventListener('change', onChange);
			inject(DestroyRef).onDestroy(() => query.removeEventListener('change', onChange));
		}

		effect(() => this.apply(this.current()));
	}

	/** Switches to the other theme, and remembers it. */
	toggle(): void {
		const next: ThemeName = this.current() === 'dark' ? 'light' : 'dark';
		this.writeCookie(next);

		// Applied straight away, not left to the effect, so the cross-fade below captures it.
		const switchTheme = () => {
			this.chosen.set(next);
			this.apply(next);
		};

		const reducedMotion = this.document.defaultView?.matchMedia?.(
			'(prefers-reduced-motion: reduce)',
		).matches;
		if (this.document.startViewTransition && !reducedMotion) {
			this.document.startViewTransition(switchTheme);
		} else {
			switchTheme();
		}
	}

	private apply(theme: ThemeName): void {
		const root = this.document.documentElement;
		root.setAttribute('data-theme', theme);

		// The browser's own bars (e.g. a phone's address bar) take the page's colour.
		const style = this.document.defaultView?.getComputedStyle(root);
		const base = style?.getPropertyValue('--milk').trim();
		if (!base) return;
		const metas = this.document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
		for (const meta of metas) meta.content = base;
	}

	private readCookie(): ThemeName | null {
		try {
			return (COOKIE_PATTERN.exec(this.document.cookie)?.[1] as ThemeName | undefined) ?? null;
		} catch {
			// Cookies are off limits, e.g. in a sandboxed frame.
			return null;
		}
	}

	private writeCookie(theme: ThemeName): void {
		const secure = this.document.location?.protocol === 'https:' ? '; secure' : '';
		try {
			this.document.cookie = `${COOKIE}=${theme}; path=/; max-age=${ONE_YEAR_IN_SECONDS}; samesite=lax${secure}`;
		} catch {
			// Cookies are off limits: the choice lasts until the page is closed.
		}
	}
}
