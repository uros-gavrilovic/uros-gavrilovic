import {
	ChangeDetectionStrategy,
	Component,
	DOCUMENT,
	effect,
	ElementRef,
	inject,
	signal,
	viewChildren,
} from '@angular/core';
import { PROJECTS } from '../../data/projects';
import { PROFILE } from '../../data/social';
import { Icon } from '../../shared/icon/icon';
import { TagList } from '../../shared/tag-list/tag-list';
import { ProjectDialog } from './project-dialog/project-dialog';

/** The query parameter that links to a project's details, as in `/?project=faculty-flow`. */
export const PROJECT_PARAM = 'project';

/** The id of the section, which a link to a project's details also carries as its hash. */
const SECTION_ID = 'projects';

@Component({
	selector: 'app-project',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Icon, ProjectDialog, TagList],
	templateUrl: './projects.html',
	styleUrl: './projects.scss',
})
export class Projects {
	protected readonly projects = PROJECTS;
	protected readonly profile = PROFILE;
	protected readonly sectionId = SECTION_ID;

	private readonly document = inject(DOCUMENT);

	/** The project a link opened the page on, or -1. */
	private readonly linked = PROJECTS.findIndex(
		(p) => p.slug === new URLSearchParams(this.document.location.search).get(PROJECT_PARAM),
	);

	protected readonly selected = signal(Math.max(this.linked, 0));
	protected readonly detailsOpen = signal(this.linked >= 0);

	protected readonly cardButtons = viewChildren<ElementRef<HTMLButtonElement>>('cardButton');

	constructor() {
		// The address bar links to what's on screen. Open details make it `?project=<slug>#projects`:
		// the hash makes a page opened from the link glide to this section behind the details (see
		// syncSectionWithUrl, which reads it after this first runs), so closing them lands on the
		// project's card. Closing takes the parameter away, as does a link to a project that doesn't
		// exist. The entry is replaced, not pushed, so the back button still leaves the page instead
		// of stepping through the projects.
		effect(() => {
			this.setProjectParam(this.detailsOpen() ? this.projects[this.selected()].slug : null);
		});
	}

	protected open(index: number): void {
		this.selected.set(index);
		this.detailsOpen.set(true);
	}

	private setProjectParam(slug: string | null): void {
		const window = this.document.defaultView;
		if (!window) return;

		const url = new URL(window.location.href);
		if (slug) {
			url.searchParams.set(PROJECT_PARAM, slug);
			url.hash = SECTION_ID;
		} else {
			url.searchParams.delete(PROJECT_PARAM);
		}

		if (url.href !== window.location.href) {
			window.history.replaceState(window.history.state, '', url);
		}
	}
}
