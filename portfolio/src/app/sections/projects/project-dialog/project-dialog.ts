import {
	ChangeDetectionStrategy,
	Component,
	effect,
	ElementRef,
	inject,
	input,
	model,
	untracked,
	viewChild,
} from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { Project } from '../../../model/model';
import { Gallery } from '../../../shared/gallery/gallery';
import { Icon } from '../../../shared/icon/icon';
import { SmoothScroll } from '../../../shared/smooth-scroll/smooth-scroll';

@Component({
	selector: 'app-project-dialog',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Dialog, Gallery, Icon],
	templateUrl: './project-dialog.html',
	styleUrl: './project-dialog.scss',
	// PrimeNG only handles Esc and backdrop clicks when it draws its own close button.
	host: { '(document:keydown.escape)': 'close()' },
})
export class ProjectDialog {
	readonly project = input.required<Project>();
	/** Colour of the icon badge, matching the project's card. */
	readonly tone = input(0);
	readonly visible = model(false);
	/**
	 * Where focus goes when the dialog closes: the project's card, so keyboard users carry on from
	 * it. Given rather than read from what had focus on opening, since nothing has when a link
	 * opened the dialog, and Safari doesn't focus a button that is clicked.
	 */
	readonly returnFocusTo = input<HTMLElement>();

	/** Closes the dialog on a press on the backdrop, but not on one inside the dialog. */
	protected readonly closeOnBackdrop = {
		mask: {
			onmousedown: (event: MouseEvent) => {
				if (event.target === event.currentTarget) this.close();
			},
		},
	};

	private readonly closeButton = viewChild<ElementRef<HTMLButtonElement>>('closeButton');

	constructor() {
		const smoothScroll = inject(SmoothScroll);
		let wasOpen = false;
		effect(() => {
			const open = this.visible();
			if (open) {
				// While the dialog is open, the browser scrolls it natively and PrimeNG locks the page.
				smoothScroll.pause();
			} else {
				smoothScroll.resume();
				if (wasOpen) untracked(this.returnFocusTo)?.focus({ preventScroll: true });
			}
			wasOpen = open;
		});
	}

	protected close(): void {
		this.visible.set(false);
	}

	/** PrimeNG would focus the gallery first; the close button comes first in reading order. */
	protected focusCloseButton(): void {
		this.closeButton()?.nativeElement.focus();
	}
}
