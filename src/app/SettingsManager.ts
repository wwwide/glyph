import { mkdir, readFile, writeFile } from 'fs/promises'
import { homedir } from 'os'
import { dirname, join } from 'path'

export type Settings = {
  leftPanelPath: string
  rightPanelPath: string
  // Цвета для файлов по расширению. Ключ — расширение без точки, значение — hex-цвет.
  extensionColors: Record<string, string>
  // Цвет для скрытых файлов и папок (имя начинается с точки).
  dotfileColor: string
  // Цвет фона всего приложения.
  backgroundColor: string
}

const CONFIG_PATH = join(homedir(), '.config', 'glyph', 'config.json')

export class SettingsManager {
  // Читает настройки из файла конфигурации.
  // Если файл не существует, возвращает настройки по умолчанию.
  async read(): Promise<Settings> {
    try {
      const raw = await readFile(CONFIG_PATH, 'utf8')
      return JSON.parse(raw) as Settings
    } catch {
      return this.defaults()
    }
  }

  // Сохраняет настройки в файл конфигурации.
  async save(settings: Settings): Promise<void> {
    await mkdir(dirname(CONFIG_PATH), { recursive: true })
    await writeFile(CONFIG_PATH, JSON.stringify(settings, null, 2), 'utf8')
  }

  private defaults(): Settings {
    const cwd = process.cwd()
    return {
      leftPanelPath: cwd,
      rightPanelPath: cwd,
      extensionColors: {
        js: '#94d794',
        md: '#88aaff',
        txt: '#aaffaa',
        json: '#dd359a',
      },
      dotfileColor: '#777',
      backgroundColor: '#000',
    }
  }
}
