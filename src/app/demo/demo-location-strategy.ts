import { HashLocationStrategy } from '@angular/common';
import { Injectable } from '@angular/core';

// A bare fragment resolves against the document base and drops the demo flag on refresh.
@Injectable()
export class DemoLocationStrategy extends HashLocationStrategy {
  override prepareExternalUrl(internal: string) {
    return '/?demo=1' + super.prepareExternalUrl(internal);
  }
}
