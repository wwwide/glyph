import { Component } from './components'

export class FocusManager {
  private components: Component[]
  private activeIndex = 0

  constructor(components: Component[]) {
    this.components = components

    // Передаём фокус первому компоненту при инициализации.
    if (components.length > 0) {
      components[0].onFocus()
    }
  }

  dispatchKey(key: string): void {
    // \t — Tab, \u001b[Z — Shift+Tab.
    if (key === '\t') {
      this.focusNext()
    } else if (key === '\u001b[Z') {
      this.focusPrev()
    } else {
      this.components[this.activeIndex]?.onKey(key)
    }
  }

  private focusNext(): void {
    this.components[this.activeIndex]?.onBlur()
    this.activeIndex = (this.activeIndex + 1) % this.components.length
    this.components[this.activeIndex]?.onFocus()
  }

  blurActive(): void {
    this.components[this.activeIndex]?.onBlur()
  }

  private focusPrev(): void {
    this.components[this.activeIndex]?.onBlur()
    this.activeIndex = (this.activeIndex - 1 + this.components.length) % this.components.length
    this.components[this.activeIndex]?.onFocus()
  }
}
