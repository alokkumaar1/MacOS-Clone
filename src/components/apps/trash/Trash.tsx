'use client'

import { useSystemStore } from '@/store/systemStore'
import { Trash2, RotateCcw } from 'lucide-react'
import { getFileIcon, formatFileSize, formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

export function TrashApp() {
  const { fileSystem, restoreFromTrash, deleteFile, settings } = useSystemStore()
  const dark = settings.darkMode
  const trashedItems = fileSystem.filter(f => f.isTrashed)

  const emptyTrash = () => {
    trashedItems.forEach(f => deleteFile(f.id))
  }

  const bg = dark ? 'bg-[#1e1e1e]' : 'bg-white'
  const textColor = dark ? 'text-white' : 'text-gray-900'
  const subText = dark ? 'text-white/50' : 'text-gray-500'
  const borderColor = dark ? 'border-white/8' : 'border-gray-100'

  return (
    <div className={cn('h-full flex flex-col', bg, textColor)}>
      {/* Toolbar */}
      <div className={cn('flex items-center justify-between px-4 py-2 border-b', borderColor, dark ? 'bg-[#252525]' : 'bg-[#f7f7f7]')}>
        <span className="text-sm font-semibold">Trash</span>
        {trashedItems.length > 0 && (
          <button
            onClick={emptyTrash}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium text-red-500 border border-red-200 hover:bg-red-50 transition-colors"
          >
            <Trash2 size={12} />
            Empty Trash
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {trashedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <span className="text-6xl opacity-20">🗑️</span>
            <p className={cn('text-sm font-medium', subText)}>Trash is Empty</p>
            <p className={cn('text-xs', subText)}>Items you move to Trash will appear here.</p>
          </div>
        ) : (
          <div>
            <div className={cn('grid px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wide border-b sticky top-0', subText, borderColor, bg)}
              style={{ gridTemplateColumns: '40px 1fr 140px 80px 100px' }}>
              <span />
              <span>Name</span>
              <span>Date Deleted</span>
              <span>Size</span>
              <span>Actions</span>
            </div>
            {trashedItems.map(item => (
              <div key={item.id}
                className={cn('grid px-4 py-2 items-center border-b', borderColor, dark ? 'hover:bg-white/5' : 'hover:bg-gray-50')}
                style={{ gridTemplateColumns: '40px 1fr 140px 80px 100px' }}>
                <span className="text-xl">{getFileIcon(item.name, item.type)}</span>
                <span className="text-sm truncate">{item.name}</span>
                <span className={cn('text-xs', subText)}>{formatDate(item.updatedAt)}</span>
                <span className={cn('text-xs', subText)}>{formatFileSize(item.size)}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => restoreFromTrash(item.id)}
                    className="p-1 rounded hover:bg-blue-100 text-blue-500 transition-colors" title="Restore">
                    <RotateCcw size={13} />
                  </button>
                  <button onClick={() => deleteFile(item.id)}
                    className="p-1 rounded hover:bg-red-100 text-red-500 transition-colors" title="Delete Permanently">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status */}
      {trashedItems.length > 0 && (
        <div className={cn('px-4 py-1.5 border-t text-xs', borderColor, subText, dark ? 'bg-[#252525]' : 'bg-[#f7f7f7]')}>
          {trashedItems.length} item{trashedItems.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  )
}
