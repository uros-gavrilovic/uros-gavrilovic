import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Icon } from '../../../shared/icon/icon';
import { Theme } from '../../../shared/theme/theme';

/** Switches between the light and dark theme. Its icon shows the one that's on. */
@Component({
	selector: 'app-theme-toggle',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Icon],
	templateUrl: './theme-toggle.html',
	styleUrl: './theme-toggle.scss',
})
export class ThemeToggle {
	protected readonly theme = inject(Theme);

	protected readonly dark = computed(() => this.theme.current() === 'dark');
	protected readonly label = computed(() =>
		this.dark() ? 'Switch to light theme' : 'Switch to dark theme',
	);
}
