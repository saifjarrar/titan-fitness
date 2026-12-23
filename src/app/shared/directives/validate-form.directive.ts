import { Directive, ElementRef, inject, output, HostListener } from '@angular/core';

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

@Directive({ selector: 'form[appValidate]', standalone: true, host: { novalidate: '' } })
export class ValidateFormDirective {
  private readonly form = inject<ElementRef<HTMLFormElement>>(ElementRef).nativeElement;
  readonly validSubmit = output<void>();

  @HostListener('submit', ['$event'])
  submit(event: Event) {
    event.preventDefault();
    const fields = Array.from(this.form.querySelectorAll<Field>('input, select, textarea'));
    const invalid = fields.filter((field) => !this.validate(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    this.validSubmit.emit();
  }

  @HostListener('focusout', ['$event.target'])
  @HostListener('input', ['$event.target', '$event.type'])
  check(target: EventTarget | null, type?: string) {
    if (!(
      target instanceof HTMLInputElement ||
      target instanceof HTMLSelectElement ||
      target instanceof HTMLTextAreaElement
    ))
      return;
    if (type === 'input' && !target.hasAttribute('aria-invalid')) return;
    this.validate(target);
  }

  private validate(field: Field) {
    const error = this.message(field);
    const container = field.closest('.field');
    if (container) {
      let hint = container.querySelector<HTMLElement>('.validation-error');
      if (error && !hint) {
        hint = document.createElement('small');
        hint.className = 'error validation-error';
        hint.id = field.id + '-error';
        hint.setAttribute('role', 'alert');
        container.append(hint);
      }
      if (error && hint) {
        hint.textContent = error;
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', hint.id);
      } else {
        hint?.remove();
        field.removeAttribute('aria-invalid');
        field.removeAttribute('aria-describedby');
      }
    }
    return !error;
  }
  private message(field: Field): string {
    if (!field.willValidate) return '';
    const validity = field.validity;
    if (validity.badInput) return 'Enter a valid number or date.';
    if (field.required && !field.value.trim())
      return field instanceof HTMLSelectElement ? 'Choose an option.' : 'This field is required.';
    if (field instanceof HTMLInputElement && field.type === 'tel' && field.value) {
      const digits = field.value.replace(/\D/g, '');
      if (!/^\+?[\d ()-]+$/.test(field.value) || digits.length < 7 || digits.length > 15)
        return field.title || 'Enter a valid phone number.';
    }
    if (validity.typeMismatch || validity.patternMismatch)
      return field.title || 'Enter a valid value.';
    if (validity.stepMismatch) return field.title || 'Enter a whole number.';
    return field.validationMessage;
  }
}
