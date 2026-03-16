import { Component, type RenderContext } from './components'
import type { ApplicationProps } from './Application/Application.types'

export class Renderer {
  private root: Component
  private props: ApplicationProps

  constructor(root: Component, props: ApplicationProps) {
    this.root = root
    this.props = props

    // Renderer владеет ctx и отвечает за перерисовку при изменении размера терминала.
    process.stdout.on('resize', () => this.render())
  }

  start(): void {
    this.render()
  }

  private render(): void {
    const ctx: RenderContext = {
      width: process.stdout.columns,
      height: process.stdout.rows,
      theme: this.props.theme,
    }

    this.mount(this.root, ctx)

    const lines = this.collect(this.root, ctx)

    // Перемещаем курсор в левый верхний угол и очищаем экран до конца.
    // Это надёжнее чем отслеживать количество строк: не зависит от
    // того, сколько строк было выведено в прошлый раз.
    process.stdout.write('\u001b[H')
    process.stdout.write('\u001b[0J')

    process.stdout.write(lines.join('\n'))

    // Рисуем оверлеи поверх основного контента через абсолютное позиционирование.
    for (const overlay of this.root.getOverlays()) {
      const result = overlay.renderOverlay(ctx)
      result.lines.forEach((line, i) => {
        process.stdout.write(`\u001b[${result.row + i};${result.col}H`)
        process.stdout.write(line)
      })
    }
  }

  // Рекурсивно обходит дерево компонентов и регистрирует
  // callback перерисовки на каждом компоненте.
  private mount(component: Component, ctx: RenderContext): void {
    component.onUpdated(() => this.render())

    const result = component.render(ctx)

    if (typeof result === 'string') { return }

    const children = Array.isArray(result) ? result : [result]
    children.forEach((child) => {
      if (child instanceof Component) { this.mount(child, ctx) }
    })
  }

  // Рекурсивно собирает строки вывода из дерева компонентов.
  private collect(component: Component, ctx: RenderContext): string[] {
    const result = component.render(ctx)

    if (typeof result === 'string') { return [result] }

    const children = Array.isArray(result) ? result : [result]
    return children.flatMap((child) =>
      typeof child === 'string' ? child : this.collect(child, ctx),
    )
  }
}
