import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { providePrimeNG } from 'primeng/config';
import { MatchaPreset } from './primeng-preset';
import { environment } from './environment/environment';

export const appConfig: ApplicationConfig = {
	providers: [
		provideBrowserGlobalErrorListeners(),
		providePrimeNG({
			license: environment.primeUiLicense,
			theme: {
				preset: MatchaPreset,
				// The preset takes its colours from the site's palette, which switches with the theme
				// itself (see styles.scss), so PrimeNG's own dark mode is tied to a class that's never set.
				options: { darkModeSelector: '.app-dark' },
			},
		}),
	],
};
