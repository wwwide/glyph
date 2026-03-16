import { Application, Box, Stack } from '../ui'
import { theme } from './constants'
import { ManagerApi } from './ManagerApi'
import { Panel } from './Panel'
import { SettingsManager, type Settings } from './SettingsManager'

export class Glyph {
  private api = new ManagerApi()
  private settings = new SettingsManager()

  async run(): Promise<void> {
    const config = await this.settings.read()

    const [leftPanel, rightPanel] = await Promise.all([
      this.buildPanel(config.leftPanelPath, config, 'leftPanelPath'),
      this.buildPanel(config.rightPanelPath, config, 'rightPanelPath'),
    ])

    const root = new Box({
      backgroundColor: config.backgroundColor,
      children: [
        new Stack({
          direction: 'row',
          children: [leftPanel, rightPanel],
        }),
      ],
    })

    const app = new Application(root, { theme })
    app.run()
  }

  private async buildPanel(
    path: string,
    config: Pick<Settings, 'extensionColors' | 'dotfileColor'>,
    panelKey: 'leftPanelPath' | 'rightPanelPath',
  ): Promise<Panel> {
    const files = await this.api.listFiles(path)
    return new Panel({ path, files, config, api: this.api, settings: this.settings, panelKey })
  }
}
