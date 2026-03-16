import stripAnsi from 'strip-ansi'
import { Component, type RenderContext, type RenderResult } from '../Component'
import type { StackProps } from './Stack.types'

export class Stack extends Component {
  private props: StackProps

  constructor(props: StackProps) {
    super()
    this.props = props
    this.setChildren(props.children ?? [])
  }

  render(ctx: RenderContext): RenderResult {
    if (this.children.length === 0) {
      return []
    }

    if (this.props.direction === 'column') {
      return this.renderColumn(ctx)
    }

    return this.renderRow(ctx)
  }

  // Делит ctx.height поровну между детьми и складывает строки вертикально.
  private renderColumn(ctx: RenderContext): string[] {
    const count = this.children.length
    const baseHeight = Math.floor(ctx.height / count)

    return this.children.flatMap((child, i) => {
      // Последний ребёнок получает остаток, чтобы не было незаполненных строк.
      const height =
        i === count - 1 ? ctx.height - baseHeight * (count - 1) : baseHeight
      const lines = this.collectLines([child], { ...ctx, height })

      // Дополняем до выделенной высоты, если контент короче.
      while (lines.length < height) { lines.push('') }
      return lines.slice(0, height)
    })
  }

  // Делит ctx.width поровну между детьми и склеивает строки горизонтально.
  private renderRow(ctx: RenderContext): string[] {
    const count = this.children.length
    const baseWidth = Math.floor(ctx.width / count)

    const columns = this.children.map((child, i) => {
      // Последний ребёнок получает остаток по ширине.
      const width =
        i === count - 1 ? ctx.width - baseWidth * (count - 1) : baseWidth
      const lines = this.collectLines([child], { ...ctx, width })
      return { lines, width }
    })

    // Для каждой строки берём срез из каждой колонки и склеиваем.
    return Array.from({ length: ctx.height }, (_, i) =>
      columns
        .map(({ lines, width }) => {
          const line = lines[i] ?? ''
          const visibleLength = stripAnsi(line).length
          // Дополняем пробелами до ширины колонки, чтобы следующая колонка
          // начиналась в правильной позиции.
          return line + ' '.repeat(Math.max(0, width - visibleLength))
        })
        .join(''),
    )
  }
}
