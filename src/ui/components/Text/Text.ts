import chalk from 'chalk'
import { Component, type RenderContext } from '../Component/Component'
import type { TextProps } from './Text.types'

export class Text extends Component {
  private value: string | (() => string)
  private props: TextProps

  constructor(value: string | (() => string), props: TextProps = {}) {
    super()
    this.value = value
    this.props = props
  }

  render(ctx: RenderContext): string {
    const text = typeof this.value === 'function' ? this.value() : this.value
    let result = chalk.hex(this.props.color || ctx.theme.colors.text)(text)

    if (this.props.backgroundColor) {
      result = chalk.bgHex(this.props.backgroundColor)(result)
    }

    return result
  }
}
