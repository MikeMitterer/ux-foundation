/**
 * Der Verweis auf die Startansicht in der Kopfzeile.
 *
 * Am Telefon entfällt die Wortmarke, und mit ihr verschwand der Name des
 * Verweises: Ein Screenreader sagte nur „Link“.
 */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import { UxTopbar } from '@ux/index'

const brandLink = (props: Record<string, string>) =>
  mount(UxTopbar, { props: { brandLead: 'UX', ...props } }).get('.ux-topbar__brand')

describe('UxTopbar', () => {
  it('nennt den Startverweis nach der Wortmarke, auch wenn sie ausgeblendet ist', () => {
    expect(brandLink({ brandAccent: 'Foundation' }).attributes('aria-label')).toBe('UXFoundation')
    expect(brandLink({}).attributes('aria-label')).toBe('UX')
  })

  it('nimmt stattdessen den Namen der App, wenn es einen gibt', () => {
    expect(brandLink({ ariaLabel: 'Zur Übersicht' }).attributes('aria-label')).toBe('Zur Übersicht')
  })
})
