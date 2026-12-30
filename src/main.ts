import { LocationStrategy } from '@angular/common';
import { HttpBackend } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { DEMO_MODE } from './app/core/demo-mode';

async function start() {
  if (new URLSearchParams(location.search).get('demo') !== '1') {
    return bootstrapApplication(App, appConfig);
  }

  const { DemoBackend } = await import('./app/demo/demo-backend');
  const { DemoLocationStrategy } = await import('./app/demo/demo-location-strategy');
  return bootstrapApplication(App, {
    providers: [
      ...appConfig.providers,
      { provide: DEMO_MODE, useValue: true },
      { provide: HttpBackend, useClass: DemoBackend },
      { provide: LocationStrategy, useClass: DemoLocationStrategy },
    ],
  });
}

start().catch(error => console.error(error));
