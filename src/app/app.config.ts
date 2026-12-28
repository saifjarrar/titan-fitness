import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { portalInterceptor } from './core/services/portal.interceptor';
import { ApplicationConfig } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  BaseRouteReuseStrategy,
  RouteReuseStrategy,
  PreloadAllModules,
  provideRouter,
  withPreloading,
} from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { routes } from './app.routes';

// Switching records from global search must rebuild the detail form with the new ID.
class RecordRouteReuseStrategy extends BaseRouteReuseStrategy {
  override shouldReuseRoute(
    next: ActivatedRouteSnapshot,
    current: ActivatedRouteSnapshot,
  ): boolean {
    return (
      super.shouldReuseRoute(next, current) &&
      next.paramMap.get('id') === current.paramMap.get('id')
    );
  }
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideHttpClient(withInterceptors([portalInterceptor])),
    { provide: RouteReuseStrategy, useClass: RecordRouteReuseStrategy },
    provideAnimationsAsync(),
  ],
};
