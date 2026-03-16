import type { Component } from '../Component'

export type StackProps = {
  direction: 'row' | 'column'
  children?: Component[]
}
