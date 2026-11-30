import { ComponentFixture, DeferBlockState, TestBed } from '@angular/core/testing';
import { App } from './app';
import { PROJECTS } from './data/projects';

import { MAILTO, PROFILE, SOCIAL_LINKS } from './data/social';

describe('App', () => {
	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [App],
		}).compileComponents();
	});

	// Opening a project writes it into the URL, which would carry over into the next test.
	afterEach(() => window.history.replaceState(null, '', '/'));

	async function render(): Promise<HTMLElement> {
		const fixture = TestBed.createComponent(App);
		await fixture.whenStable();
		return fixture.nativeElement as HTMLElement;
	}

	/** Renders the page with its @defer blocks loaded, which includes the project dialog. */
	async function renderWithDialog(): Promise<ComponentFixture<App>> {
		const fixture = TestBed.createComponent(App);
		await fixture.whenStable();
		for (const block of await fixture.getDeferBlocks()) {
			await block.render(DeferBlockState.Complete);
		}
		return fixture;
	}

	it('should create the app', () => {
		const fixture = TestBed.createComponent(App);
		expect(fixture.componentInstance).toBeTruthy();
	});

	it('should render the name as the only h1', async () => {
		const page = await render();
		const headings = page.querySelectorAll('h1');
		expect(headings.length).toBe(1);
		expect(headings[0].textContent).toContain('Uroš');
		expect(headings[0].textContent).toContain('Gavrilović');
	});

	it('should point every nav link at a section on the page', async () => {
		const page = await render();
		const hrefs = Array.from(page.querySelectorAll('nav a')).map((a) => a.getAttribute('href'));
		expect(hrefs.length).toBeGreaterThan(0);
		for (const href of hrefs) {
			expect(href).toMatch(/^#/);
			expect(page.querySelector(href!), `missing target for ${href}`).toBeTruthy();
		}
	});

	it('should render every project and social link from the data file', async () => {
		const page = await render();
		expect(page.querySelectorAll('#projects .card').length).toBe(PROJECTS.length);
		expect(page.querySelectorAll('.hero__social a').length).toBe(SOCIAL_LINKS.length);
	});

	it('should point every profile link at the address in the data file', async () => {
		const page = await render();
		const profileLinks = Array.from(page.querySelectorAll('a'))
			.map((a) => a.getAttribute('href')!)
			.filter((href) => /github\.com|linkedin\.com|^mailto:/.test(href));
		expect(profileLinks.length).toBeGreaterThan(0);
		for (const href of profileLinks) {
			expect([PROFILE.github, PROFILE.linkedin, MAILTO]).toContain(href);
		}
	});

	it('should give every project a unique slug that is safe in a URL', () => {
		const slugs = PROJECTS.map((p) => p.slug);
		expect(new Set(slugs).size).toBe(slugs.length);
		for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
	});

	it("should open a project's details from its card", async () => {
		const fixture = await renderWithDialog();
		const project = PROJECTS[1];

		const cards = fixture.nativeElement.querySelectorAll('.card__open');
		(cards[1] as HTMLButtonElement).click();
		await fixture.whenStable();

		// The dialog is attached to <body>, outside the app's element.
		const dialog = document.querySelector('[role="dialog"]');
		expect(dialog, 'dialog should be open').toBeTruthy();
		expect(dialog!.querySelector('h2')!.textContent).toContain(project.name);
		expect(dialog!.textContent).toContain(project.longDescription[0]);
		expect(dialog!.querySelectorAll('.slide').length).toBe(project.gallery!.length);
		expect(dialog!.querySelector<HTMLAnchorElement>('a.btn')!.href).toBe(project.href);
	});

	it('should close the details on Esc and give focus back to the card', async () => {
		const fixture = await renderWithDialog();
		const card = fixture.nativeElement.querySelectorAll('.card__open')[2] as HTMLButtonElement;
		card.focus();
		card.click();
		await fixture.whenStable();

		// Once the dialog has opened, focus starts on its close button.
		await vi.waitFor(() =>
			expect(document.activeElement?.getAttribute('aria-label')).toBe('Close'),
		);

		document.activeElement!.dispatchEvent(
			new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
		);
		await fixture.whenStable();

		await vi.waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
		expect(document.activeElement).toBe(card);
	});

	it('should put the open project in the URL and take it out again on close', async () => {
		const fixture = await renderWithDialog();
		const project = PROJECTS[1];

		(fixture.nativeElement.querySelectorAll('.card__open')[1] as HTMLButtonElement).click();
		await fixture.whenStable();
		expect(window.location.search).toBe(`?project=${project.slug}`);
		expect(window.location.hash).toBe('#projects');

		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		await fixture.whenStable();
		expect(window.location.search).toBe('');
	});

	it('should open the project a link points at, and hand focus to its card on close', async () => {
		const index = 2;
		// Without the section hash, which a copied link has but a typed one may not.
		window.history.replaceState(null, '', `/?project=${PROJECTS[index].slug}`);
		// Not renderWithDialog: the open details have to load the dialog without waiting for idle,
		// and forcing the block to render again would recreate the dialog that already opened.
		const fixture = TestBed.createComponent(App);
		await fixture.whenStable();

		await vi.waitFor(() =>
			expect(document.querySelector('[role="dialog"] h2')?.textContent).toContain(
				PROJECTS[index].name,
			),
		);

		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		await fixture.whenStable();

		await vi.waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
		expect(document.activeElement).toBe(
			fixture.nativeElement.querySelectorAll('.card__open')[index],
		);
		expect(window.location.search).toBe('');
		// The hash it was given brought the page to the projects; it stays to mark where it is.
		expect(window.location.hash).toBe('#projects');
	});

	it("should drop a link to a project that doesn't exist and show the page as usual", async () => {
		window.history.replaceState(null, '', '/?project=no-such-project');
		await renderWithDialog();

		expect(document.querySelector('[role="dialog"]')).toBeNull();
		expect(window.location.search).toBe('');
	});
});
