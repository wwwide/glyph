export type SelectItem = {
  label: string
  value: string
  color?: string
}

export type SelectProps = {
  items: SelectItem[]
  value: string
  onChange: (value: string) => void
  // Если true, onChange срабатывает сразу при навигации стрелками,
  // а не по нажатию Enter.
  changeOnSelect?: boolean
  onBackspace?: () => void
  // Вызывается для клавиш, которые Select не обрабатывает сам.
  onUnhandledKey?: (key: string) => void
}
