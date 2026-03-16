import type { Component } from '../Component'

export type BorderConfig = {
  color?: string
}

export type BoxProps = {
  children?: Component[]
  fill?: boolean
  width?: number
  height?: number
  border?: boolean | BorderConfig
  padding?: number | [number, number, number, number]
  backgroundColor?: string
}
