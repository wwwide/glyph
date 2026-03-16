import chalk from 'chalk'
import stripAnsi from 'strip-ansi'
import {
  Component,
  type OverlayComponent,
  type OverlayResult,
  type RenderContext,
  type RenderResult,
} from '../Component/Component'
import { FocusManager } from '../../FocusManager'
import type { ModalProps } from './Modal.types'

export class Modal extends Component {
  private isOpen = false
  private onClose: ModalProps['onClose']
  private title: ModalProps['title']
  private internalFocusManager?: FocusManager

  constructor(props: ModalProps = {}) {
    super()
    this.onClose = props.onClose
    this.title = props.title
    this.setChildren(props.children ?? [])
  }

  open(): void {
    this.isOpen = true
    const focusable = this.children.flatMap((c) =>
      c.focusable ? [c] : c.getFocusable(),
    )
    if (focusable.length > 0) {
      this.internalFocusManager = new FocusManager(focusable)
    }
    this.invalidate()
  }

  close(): void {
    this.internalFocusManager?.blurActive()
    this.internalFocusManager = undefined
    this.isOpen = false
    this.onClose?.()
    this.invalidate()
  }

  get opened(): boolean {
    return this.isOpen
  }

  // Дочерние компоненты модала не участвуют в навигации приложения.
  getFocusable(): Component[] {
    return []
  }

  getOverlays(): OverlayComponent[] {
    return this.isOpen ? [this] : []
  }

  // Модал не рендерится в основном дереве — только через renderOverlay.
  render(_: RenderContext): RenderResult {
    return []
  }

  renderOverlay(ctx: RenderContext): OverlayResult {
    // Ограничиваем контент, оставляя отступ от краёв экрана.
    const maxInnerWidth = ctx.width - 6
    const contentCtx: RenderContext = {
      width: maxInnerWidth,
      height: ctx.height - 4,
      theme: ctx.theme,
    }

    const titleLine = this.title
      ? this.title.toUpperCase()
      : null

    const contentLines = this.collectLines(this.children, contentCtx)

    const innerWidth = Math.max(
      1,
      ...(titleLine ? [stripAnsi(titleLine).length] : []),
      ...contentLines.map((l) => stripAnsi(l).length),
    )

    // Заполняем каждую строку до innerWidth и применяем фон темы.
    const bg = (s: string) => chalk.bgHex(ctx.theme.colors.modalBackground)(s)

    const padLine = (line: string) => {
      const visible = stripAnsi(line).length
      return line + ' '.repeat(Math.max(0, innerWidth - visible))
    }

    const lines: string[] = []
    lines.push(bg('┌' + '─'.repeat(innerWidth + 2) + '┐'))
    if (titleLine) {
      lines.push(bg('│ ' + padLine(titleLine) + ' │'))
      lines.push(bg('├' + '─'.repeat(innerWidth + 2) + '┤'))
    }
    for (const line of contentLines) {
      lines.push(bg('│ ') + padLine(line) + bg(' │'))
    }
    lines.push(bg('└' + '─'.repeat(innerWidth + 2) + '┘'))

    const boxWidth = innerWidth + 4
    const boxHeight = lines.length

    // Центрируем модал на экране (координаты 1-индексированные).
    const row = Math.max(1, Math.floor((ctx.height - boxHeight) / 2) + 1)
    const col = Math.max(1, Math.floor((ctx.width - boxWidth) / 2) + 1)

    return { lines, row, col }
  }

  onKey(key: string): void {
    // \u001b — Escape.
    if (key === '\u001b') {
      this.close()
      return
    }
    this.internalFocusManager?.dispatchKey(key)
  }
}
