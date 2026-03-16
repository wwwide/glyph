import chalk from 'chalk'
import stripAnsi from 'strip-ansi'
import { Component, type RenderContext, type RenderResult } from '../Component'
import type { BoxProps } from './Box.types'

// Нормализует padding в формат [top, right, bottom, left].
const normalizePadding = (
  padding: number | [number, number, number, number] = 0,
): [number, number, number, number] => {
  if (typeof padding === 'number') {
    return [padding, padding, padding, padding]
  }
  return padding
}

export class Box extends Component {
  private props: BoxProps

  constructor(props: BoxProps = {}) {
    super()
    this.props = props
    this.setChildren(props.children ?? [])
  }

  render(ctx: RenderContext): RenderResult {
    const { fill = false, padding, backgroundColor } = this.props
    const [padTop, padRight, padBottom, padLeft] = normalizePadding(padding)

    // Нормализуем border: false/undefined → null, true → {}, объект → сам объект.
    const borderConfig = this.props.border
      ? (typeof this.props.border === 'object' ? this.props.border : {})
      : null
    const hasBorder = borderConfig !== null

    // fill перекрывает явные width/height и растягивается на весь ctx.
    const boxWidth = fill ? ctx.width : (this.props.width ?? ctx.width)
    const boxHeight = fill ? ctx.height : this.props.height

    const innerWidth = hasBorder ? boxWidth - 2 : boxWidth
    const innerHeight =
      boxHeight !== undefined ? (hasBorder ? boxHeight - 2 : boxHeight) : undefined

    // Область для контента — то, что получают дочерние компоненты.
    const contentCtx: RenderContext = {
      width: innerWidth - padLeft - padRight,
      height: (innerHeight ?? ctx.height) - padTop - padBottom,
      theme: ctx.theme,
    }

    const contentLines = this.collectLines(this.children, contentCtx)

    // Добавляем вертикальные и горизонтальные отступы.
    const leftPad = ' '.repeat(padLeft)
    const emptyLine = ' '.repeat(innerWidth)
    const paddedLines: string[] = [
      ...Array<string>(padTop).fill(emptyLine),
      ...contentLines.map((line) => leftPad + line),
      ...Array<string>(padBottom).fill(emptyLine),
    ]

    // Заполняем строку до полной ширины и применяем фон.
    const applyBackground = (line: string): string => {
      const visibleLength = stripAnsi(line).length
      const filled = line + ' '.repeat(Math.max(0, innerWidth - visibleLength))
      return backgroundColor ? chalk.bgHex(backgroundColor)(filled) : filled
    }

    // Число строк внутри бокса: явное или по содержимому.
    const totalLines = innerHeight ?? paddedLines.length

    if (!hasBorder) {
      const result = paddedLines.slice(0, totalLines)
      while (result.length < totalLines) {
        result.push(emptyLine)
      }
      return result.map(applyBackground)
    }

    // Применяем цвет к символам рамки, если он задан.
    const colorize = (s: string): string =>
      borderConfig.color ? chalk.hex(borderConfig.color)(s) : s

    const top = colorize('┌' + '─'.repeat(innerWidth) + '┐')
    const bottom = colorize('└' + '─'.repeat(innerWidth) + '┘')

    const lines: string[] = [top]
    for (let i = 0; i < totalLines; i++) {
      lines.push(colorize('│') + applyBackground(paddedLines[i] ?? '') + colorize('│'))
    }
    lines.push(bottom)

    return lines
  }
}
