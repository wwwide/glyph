import { readdir } from 'fs/promises'

export type FileEntry = {
  name: string
  isDirectory: boolean
}

export class ManagerApi {
  // Возвращает путь к текущей рабочей директории.
  getCurrentPath(): string {
    return process.cwd()
  }

  // Возвращает список файлов и папок по указанному пути.
  async listFiles(path: string): Promise<FileEntry[]> {
    const entries = await readdir(path, { withFileTypes: true })
    const files = entries.map((entry) => ({
      name: entry.name,
      isDirectory: entry.isDirectory(),
    }))

    // Папки идут первыми, внутри каждой группы — алфавитный порядок.
    return files.sort((a, b) => {
      if (a.isDirectory !== b.isDirectory) {
        return a.isDirectory ? -1 : 1
      }
      return a.name.localeCompare(b.name)
    })
  }
}
