import type { Component } from '../Component/Component'

export type ModalProps = {
  children?: Component[]
  onClose?: () => void
  title?: string
}
