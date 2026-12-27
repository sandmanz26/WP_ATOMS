import { useState } from 'react'
import { Modal, Select, Typography, message } from 'antd'
import { useContracts } from './contractStore'

const { Text } = Typography

interface JoinGroupModalProps {
  open: boolean
  onClose: () => void
  onJoin: (group: string) => void
}

export default function JoinGroupModal({ open, onClose, onJoin }: JoinGroupModalProps) {
  const groups = new Set(useContracts().map(c => c.contractGroup).filter(g => g?.trim()))
  const [selectedGroup, setSelectedGroup] = useState<string | undefined>()

  const handleConfirm = () => {
    if (!selectedGroup) return
    onJoin(selectedGroup)
    message.success(`Successfully joined group: ${selectedGroup}`)
    setSelectedGroup(undefined)
    onClose()
  }

  const handleCancel = () => {
    setSelectedGroup(undefined)
    onClose()
  }

  return (
    <Modal
      open={open}
      title="Join Existing Group"
      onCancel={handleCancel}
      onOk={handleConfirm}
      okText="Confirm"
      cancelText="Cancel"
      okButtonProps={{ disabled: !selectedGroup, type: 'primary' }}
      width={480}
      centered
    >
      <div style={{ marginTop: 16, marginBottom: 8 }}>
        <Text style={{ display: 'block', marginBottom: 8 }}>
          <span style={{ color: '#ff4d4f', marginRight: 3 }}>*</span>
          Select Group
        </Text>
        <Select
          value={selectedGroup}
          onChange={setSelectedGroup}
          placeholder="Search or select a group"
          style={{ width: '100%' }}
          showSearch
          options={[...groups].map(g => ({ label: g, value: g }))}
        />
      </div>
    </Modal>
  )
}
