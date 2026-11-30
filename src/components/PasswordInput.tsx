import { useState, type ComponentProps, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'

type Props = Omit<ComponentProps<typeof InputGroupInput>, 'type'> & {
  /** Shown at the start of the field, e.g. a lock. */
  icon?: ReactNode
  /** Classes for the outer group (height, radius), not the input. */
  groupClassName?: string
}

/** A password input with an eye button that shows or hides what was typed. */
export default function PasswordInput({ icon, groupClassName, ...props }: Props) {
  const [visible, setVisible] = useState(false)

  return (
    <InputGroup className={groupClassName}>
      {icon && <InputGroupAddon>{icon}</InputGroupAddon>}
      <InputGroupInput {...props} type={visible ? 'text' : 'password'} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-xs"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
