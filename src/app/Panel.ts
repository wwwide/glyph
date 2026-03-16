import { resolve } from 'path'
import { Box, Component, Select, Text } from '../ui'
import type { RenderContext, SelectItem } from '../ui'
import { NewItemModal } from './components/NewItemModal'
import { theme } from './constants'
import type { FileEntry, ManagerApi } from './ManagerApi'
import type { SettingsManager, Settings } from './SettingsManager'

type PanelConfig = Pick<Settings, 'extensionColors' | 'dotfileColor'>

export type PanelProps = {
  path: string
  files: FileEntry[]
  config: PanelConfig
  api: ManagerApi
  settings: SettingsManager
  panelKey: 'leftPanelPath' | 'rightPanelPath'
}

export class Panel extends Component {
  private currentPath: string
  private select: Select
  private box: Box
  private readonly pathLabel: Text
  private readonly newItemModal: NewItemModal
  private config: PanelConfig
  private api: ManagerApi
  private settings: SettingsManager
  private panelKey: 'leftPanelPath' | 'rightPanelPath'

  constructor(props: PanelProps) {
    super()

    this.currentPath = resolve(props.path)
    this.config = props.config
    this.api = props.api
    this.settings = props.settings
    this.panelKey = props.panelKey

    const items = this.buildItems(props.files)
    this.pathLabel = new Text(() => this.currentPath, {
      color: theme.colors.success,
    })
    this.select = new Select({
      items,
      value: items[0]?.value ?? '',
      onChange: this.navigate,
      onBackspace: this.navigateUp,
      onUnhandledKey: this.handleKey,
    })
    this.box = new Box({
      fill: true,
      border: true,
      padding: [0, 1, 0, 1],
      children: [this.select],
    })
    this.newItemModal = new NewItemModal()
    this.setChildren([this.pathLabel, this.box, this.newItemModal])
  }

  render(ctx: RenderContext) {
    const labelLines = this.collectLines([this.pathLabel], ctx)
    const boxLines = this.collectLines([this.box], { ...ctx, height: ctx.height - labelLines.length })
    return [...labelLines, ...boxLines]
  }

  private handleKey = (key: string): void => {
    // \u001b[18~ — F7.
    if (key === '\u001b[18~') {
      this.newItemModal.open()
    }
  }

  private navigateUp = (): void => {
    const parent = resolve(this.currentPath, '..')
    if (parent !== this.currentPath) {
      void this.navigate(parent)
    }
  }

  private navigate = async (value: string): Promise<void> => {
    const resolved = resolve(value)
    try {
      const files = await this.api.listFiles(resolved)
      this.currentPath = resolved
      const items = this.buildItems(files)
      this.select.setItems(items, items[0]?.value ?? '')
      const config = await this.settings.read()
      await this.settings.save({ ...config, [this.panelKey]: this.currentPath })
    } catch {
      // Не директория — игнорируем.
    }
  }

  private buildItems(files: FileEntry[]): SelectItem[] {
    const isRoot = resolve(this.currentPath, '..') === this.currentPath

    const fileItems = files.map((entry) => {
      const isDotfile = entry.name.startsWith('.')
      const ext = entry.name.split('.').pop() ?? ''
      const color = entry.isDirectory
        ? theme.colors.primary
        : isDotfile
          ? this.config.dotfileColor
          : this.config.extensionColors[ext]
      return {
        label: entry.isDirectory ? `▸ ${entry.name}` : `- ${entry.name}`,
        value: resolve(this.currentPath, entry.name),
        color,
      }
    })

    if (isRoot) {
      return fileItems
    }

    return [
      {
        label: '▸ ..',
        value: resolve(this.currentPath, '..'),
        color: theme.colors.primary,
      },
      ...fileItems,
    ]
  }
}
