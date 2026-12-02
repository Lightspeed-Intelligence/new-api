/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { Plus, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { SectionPageLayout } from '@/components/layout'
import { Button } from '@/components/ui/button'

import { AddKeysDialog } from './components/add-keys-dialog'
import { EditKeyDialog } from './components/edit-key-dialog'
import { RemoveKeyDialog } from './components/remove-key-dialog'
import { VendorKeysTable } from './components/vendor-keys-table'
import { CHANNEL_STATUS } from './constants'
import {
  useInvalidateVendorKeys,
  useSetVendorKeysStatus,
  useVendorKeysQuery,
} from './hooks/use-vendor-keys'
import type { VendorKey } from './types'

export function VendorKeys() {
  const { t } = useTranslation()
  const keysQuery = useVendorKeysQuery()
  const invalidate = useInvalidateVendorKeys()
  const statusMutation = useSetVendorKeysStatus()
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [addOpen, setAddOpen] = useState(false)
  const [removing, setRemoving] = useState<VendorKey | null>(null)
  const [editing, setEditing] = useState<VendorKey | null>(null)
  const keys = keysQuery.data?.items ?? []
  const pendingIds = new Set(
    statusMutation.isPending ? (statusMutation.variables?.ids ?? []) : []
  )

  const toggleStatus = (key: VendorKey, enabled: boolean) => {
    statusMutation.mutate({
      ids: [key.id],
      status: enabled ? CHANNEL_STATUS.ENABLED : CHANNEL_STATUS.DISABLED,
    })
  }

  return (
    <SectionPageLayout fixedContent>
      <SectionPageLayout.Title>{t('My Keys')}</SectionPageLayout.Title>
      <SectionPageLayout.Actions>
        <Button
          variant='outline'
          onClick={() => void invalidate()}
          disabled={keysQuery.isFetching}
        >
          <RefreshCw
            className={keysQuery.isFetching ? 'size-4 animate-spin' : 'size-4'}
          />
          {t('Refresh')}
        </Button>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className='size-4' />
          {t('Add Key')}
        </Button>
      </SectionPageLayout.Actions>
      <SectionPageLayout.Content>
        <VendorKeysTable
          keys={keys}
          isLoading={keysQuery.isLoading}
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
          statusPendingIds={pendingIds}
          onToggleStatus={toggleStatus}
          onEdit={setEditing}
          onRemove={setRemoving}
        />
      </SectionPageLayout.Content>
      <AddKeysDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onAdded={() => void invalidate()}
      />
      <EditKeyDialog
        vendorKey={editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null)
        }}
        onSaved={() => void invalidate()}
      />
      <RemoveKeyDialog
        vendorKey={removing}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        onRemoved={() => void invalidate()}
      />
    </SectionPageLayout>
  )
}
