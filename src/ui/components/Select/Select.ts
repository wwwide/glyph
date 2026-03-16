import { Component, type RenderContext } from '../Component/Component'
import { Text } from '../Text/Text'
import type { SelectProps } from './Select.types'

export class Select extends Component {
  readonly focusable = true

  private items: SelectProps['items']
  private selectedIndex: number
  private onChange: SelectProps['onChange']
  private changeOnSelect: boolean
  private onBackspace: SelectProps['onBackspace']
  private onUnhandledKey: SelectProps['onUnhandledKey']

  constructor(options: SelectProps) {
    super()

    this.items = options.items
    this.onChange = options.onChange
    this.changeOnSelect = options.changeOnSelect ?? false
    this.onBackspace = options.onBackspace
    this.onUnhandledKey = options.onUnhandledKey

    // Инициализируем позицию курсора из переданного значения.
    const index = this.items.findIndex((item) => item.value === options.value)
    this.selectedIndex = index !== -1 ? index : 0
  }

  render(ctx: RenderContext): Component[] {
    return this.items.map((item, index) => {
      const isSelected = index === this.selectedIndex

      // Активный элемент в focused-компоненте подсвечивается ярче,
      // чтобы было видно, какой Select сейчас управляется с клавиатуры.
      const backgroundColor =
        isSelected && this.isFocused ? ctx.theme.colors.primary : undefined

      const color = isSelected
        ? this.isFocused
          ? ctx.theme.colors.onPrimary
          : ctx.theme.colors.onSecondary
        : item.color

      return new Text(item.label, { backgroundColor, color })
    })
  }

  setItems(items: SelectProps['items'], value: string): void {
    this.items = items
    const index = items.findIndex((item) => item.value === value)
    this.selectedIndex = index !== -1 ? index : 0
    this.invalidate()
  }

  onKey(key: string): void {
    // \u001b[A — стрелка вверх, \u001b[B — стрелка вниз.
    if (key === '\u001b[A') {
      this.selectedIndex =
        (this.selectedIndex - 1 + this.items.length) % this.items.length
      if (this.changeOnSelect) {
        this.onChange(this.items[this.selectedIndex].value)
      }
      this.invalidate()
    } else if (key === '\u001b[B') {
      this.selectedIndex = (this.selectedIndex + 1) % this.items.length
      if (this.changeOnSelect) {
        this.onChange(this.items[this.selectedIndex].value)
      }
      this.invalidate()
    } else if (key === '\r' && !this.changeOnSelect) {
      // \r — Enter.
      this.onChange(this.items[this.selectedIndex].value)
    } else if (key === '\u007f' || key === '\u001b[3~') {
      // Backspace / Delete.
      this.onBackspace?.()
    } else {
      this.onUnhandledKey?.(key)
    }
  }
}
