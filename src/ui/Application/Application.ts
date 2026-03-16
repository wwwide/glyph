import { Component } from '../components'
import { FocusManager } from '../FocusManager'
import { Renderer } from '../Renderer'
import type { ApplicationProps } from './Application.types'

export class Application {
  private exitPending = false
  private root: Component
  private renderer: Renderer
  private focusManager: FocusManager

  constructor(root: Component, props: ApplicationProps) {
    this.root = root
    this.renderer = new Renderer(root, props)
    this.focusManager = new FocusManager(root.getFocusable())
  }

  run(): void {
    // isTTY равно true, только если stdin подключён к настоящему терминалу.
    // Без TTY setRawMode недоступен, поэтому завершаемся с понятной ошибкой
    // вместо того, чтобы падать глубже в коде.
    if (!process.stdin.isTTY) {
      throw new Error('Application requires an interactive terminal (TTY).')
    }

    // Raw mode отключает стандартную обработку клавиш терминалом:
    // Ctrl+C перестаёт генерировать SIGINT и вместо этого
    // приходит в поток stdin как байт \u0003.
    process.stdin.setRawMode(true)

    // Переводит stdin в активное состояние — пока поток открыт,
    // Node.js не завершит процесс, даже если event loop пуст.
    process.stdin.resume()

    // Без явной кодировки данные приходят как Buffer — с utf8 как строка.
    process.stdin.setEncoding('utf8')

    // Переключаемся на альтернативный буфер экрана и скрываем курсор.
    // Альтернативный буфер — отдельная область без истории скролла,
    // именно так работают htop, vim и подобные программы.
    process.stdout.write('\u001b[?1049h')
    process.stdout.write('\u001b[?25l')

    // Восстанавливаем терминал при любом завершении процесса.
    process.on('exit', () => {
      process.stdout.write('\u001b[?25h')
      process.stdout.write('\u001b[?1049l')
    })

    this.renderer.start()

    process.stdin.on('data', (key: string) => {
      // \u0003 — это ETX (End of Text), который терминал посылает при Ctrl+C.
      if (key === '\u0003') {
        if (this.exitPending) {
          process.exit(0)
        }

        this.exitPending = true

        // Позиционируем сообщение на последней строке экрана,
        // не нарушая остальной layout.
        const row = process.stdout.rows
        process.stdout.write(`\u001b[${row};3H`)
        process.stdout.write(' Press Ctrl+C again to exit. ')
      } else {
        if (this.exitPending) {
          // Любое другое нажатие отменяет ожидание выхода.
          // Перерисовка экрана сотрёт сообщение.
          this.exitPending = false
          this.renderer.start()
        }

        const overlay = this.root.getOverlays()[0]
        if (overlay) {
          overlay.onKey(key)
        } else {
          this.focusManager.dispatchKey(key)
        }
      }
    })
  }
}
