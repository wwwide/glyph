import type { Theme } from '../../types'

export type RenderResult = Component | string | (Component | string)[]

// Результат рендера оверлея — строки и позиция (1-индексированная).
export type OverlayResult = {
  lines: string[]
  row: number
  col: number
}

// Компонент, который умеет рендериться поверх основного контента.
export type OverlayComponent = Component & {
  renderOverlay(ctx: RenderContext): OverlayResult
}

// Передаётся в render() и описывает доступное пространство для компонента.
export type RenderContext = {
  width: number
  height: number
  theme: Theme
}

export abstract class Component {
  // Устанавливается рендерером при монтировании компонента.
  // Этот callback должен сообщать родительскому компоненту или рендереру о том,
  // что этот компонент обновился и нуждается в перерисовке.
  private parentInvalidateHandler?: () => void

  // Флаг фокуса, устанавливается через onFocus() / onBlur().
  // Доступен в render() для изменения визуального состояния компонента.
  protected isFocused = false

  // Если true, компонент участвует в навигации по фокусу (Tab / Shift+Tab).
  readonly focusable: boolean = false

  // Дочерние компоненты. Устанавливаются через setChildren() в конструкторе контейнера.
  protected children: Component[] = []

  // Устанавливает дочерние компоненты и регистрирует цепочку инвалидации.
  // Вызывать в конструкторе вместо прямого присвоения this.children.
  protected setChildren(children: Component[]): void {
    this.children = children
    this.children.forEach((child) => child.onUpdated(() => this.invalidate()))
  }

  // Возвращает дочерние компоненты или строку для листовых компонентов.
  abstract render(ctx: RenderContext): RenderResult

  // Сигнализирует рендереру о необходимости перерисовки.
  // Вызывать после изменения внутреннего состояния компонента.
  protected invalidate(): void {
    this.parentInvalidateHandler?.()
  }

  // Возвращает открытые оверлеи (например, Modal) в поддереве.
  // Renderer вызывает это после основного рендера для отрисовки поверх контента.
  getOverlays(): OverlayComponent[] {
    return this.children.flatMap((child) => child.getOverlays())
  }

  // Рекурсивно обходит children и собирает компоненты с focusable === true.
  getFocusable(): Component[] {
    return this.children.flatMap((child) =>
      child.focusable ? [child] : child.getFocusable(),
    )
  }

  // Переопределить для обработки клавиатурного ввода,
  // когда компонент находится в фокусе.
  onKey(_key: string): void {}

  // Вызывается FocusManager при получении фокуса.
  onFocus(): void {
    this.isFocused = true
    this.invalidate()
  }

  // Вызывается FocusManager при потере фокуса.
  onBlur(): void {
    this.isFocused = false
    this.invalidate()
  }

  // Вызывается рендерером или родительским компонентом для регистрации
  // колбека, который будет вызван при обновлении этого компонента.
  onUpdated(parentInvalidateHandler: () => void): void {
    this.parentInvalidateHandler = parentInvalidateHandler
  }

  // Рекурсивно собирает строки вывода из списка дочерних компонентов.
  protected collectLines(
    components: Component[],
    ctx: RenderContext,
  ): string[] {
    return components.flatMap((child) => this.collectFromComponent(child, ctx))
  }

  private collectFromComponent(
    component: Component,
    ctx: RenderContext,
  ): string[] {
    const result = component.render(ctx)
    if (typeof result === 'string') {
      return [result]
    }
    const children = Array.isArray(result) ? result : [result]
    return children.flatMap((child) =>
      typeof child === 'string'
        ? [child]
        : this.collectFromComponent(child, ctx),
    )
  }
}
