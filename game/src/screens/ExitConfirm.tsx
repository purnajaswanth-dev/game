import { Confirm } from './Confirm.tsx'

interface ExitConfirmProps {
  lobby: boolean
  online: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ExitConfirm({ lobby, online, onConfirm, onCancel }: ExitConfirmProps) {
  return lobby ? (
    <Confirm
      title="Back to the lobby?"
      body="Your chariot leaves the contest; you remain in the hall."
      confirm="Back to lobby"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  ) : online ? (
    <Confirm title="Leave the match?" body="An automated guardian takes your chariot." confirm="Leave match" onConfirm={onConfirm} onCancel={onCancel} />
  ) : (
    <Confirm title="Leave the match?" body="Your progress in this contest will be lost." confirm="Exit to armoury" onConfirm={onConfirm} onCancel={onCancel} />
  )
}
