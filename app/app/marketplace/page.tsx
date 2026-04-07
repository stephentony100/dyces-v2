'use client'
import { useState, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useGameStore } from '@/store/gameStore'
import { useWalletStore } from '@/store/walletStore'
import { useSceneStore } from '@/store/sceneStore'
import { COLOURS, GAME_CONFIG } from '@/lib/constants'
import { triggerToast } from '@/components/ui/Toast'
import type { Share } from '@/store/gameStore'

type FilterType = 'all' | 'p1' | 'p2' | 'unclaimed' | 'mine'
type SortType   = 'recent' | 'price-low' | 'price-high'

export default function MarketplacePage() {
  const router       = useRouter()
  const shares       = useGameStore((s) => s.shares)
  const recentTrades = useGameStore((s) => s.recentTrades)
  const userShares   = useWalletStore((s) => s.userShares)
  const hoveredId    = useSceneStore((s) => s.hoveredShareId)
  const setSelected  = useSceneStore((s) => s.setSelectedShare)

  const [filter,        setFilter]        = useState<FilterType>('all')
  const [sort,          setSort]          = useState<SortType>('recent')
  const [search,        setSearch]        = useState('')
  const [purchaseShare, setPurchaseShare] = useState<number | null>(null)

  const purchaseData = useMemo(() => {
    if (purchaseShare === null) return null
    const share = shares.get(purchaseShare)
    const price = share?.price ?? 20
    return {
      shareId:     purchaseShare,
      share,
      price,
      sellerGets:  price * GAME_CONFIG.splits.seller,
      potGets:     price * GAME_CONFIG.splits.pot,
      platformFee: price * GAME_CONFIG.splits.platform,
      referralFee: price * GAME_CONFIG.splits.referral,
    }
  }, [purchaseShare, shares])

  const handleBuy = useCallback((shareId: number) => {
    setPurchaseShare(shareId)
    setSelected(shareId)
  }, [setSelected])

  const handleConfirmPurchase = useCallback(() => {
    if (purchaseShare === null || !purchaseData) return
    triggerToast({
      type:  'success',
      title: `Share #${purchaseShare} acquired`,
      body:  `$${purchaseData.price.toFixed(2)} USDC`,
      side:  purchaseData.share?.side ?? 'p1',
    })
    setPurchaseShare(null)
    setSelected(null)
  }, [purchaseShare, purchaseData, setSelected])

  const handleCancel = useCallback(() => {
    setPurchaseShare(null)
    setSelected(null)
  }, [setSelected])

  const FILTERS: { key: FilterType; label: string }[] = [
    { key: 'all',       label: 'All'       },
    { key: 'p1',        label: 'P1 Only'   },
    { key: 'p2',        label: 'P2 Only'   },
    { key: 'unclaimed', label: 'Unclaimed' },
    { key: 'mine',      label: 'My Shares' },
  ]

  const SORTS: { key: SortType; label: string }[] = [
    { key: 'recent',     label: 'Recent'  },
    { key: 'price-low',  label: 'Price ↑' },
    { key: 'price-high', label: 'Price ↓' },
  ]

  return (
    <div
      className="fixed pointer-events-none"
      style={{ top: '72px', right: 0, bottom: '56px', left: 0 }}
    >
      {/* ── Filter bar ──────────────────────────────────────────────────── */}
      <div
        className="absolute top-0 left-0 right-0 flex items-center gap-6 px-8 pointer-events-auto"
        style={{
          height:       '52px',
          borderBottom: '0.5px solid rgba(255,255,255,0.06)',
          background:   'rgba(7,8,15,0.7)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
      >
        {/* Filter pills */}
        <div className="flex items-center gap-2">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              data-cursor-hover
              className="px-4 py-1.5 text-xs tracking-[0.2em] uppercase transition-all duration-150"
              style={{
                color:      filter === key ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.3)',
                border:     filter === key ? '0.5px solid rgba(255,255,255,0.3)' : '0.5px solid rgba(255,255,255,0.08)',
                background: filter === key ? 'rgba(255,255,255,0.05)' : 'transparent',
              }}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Separator */}
        <div style={{ width: '0.5px', height: '20px', background: 'rgba(255,255,255,0.1)', flexShrink: 0 }} />

        {/* Sort */}
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>Sort:</span>
          {SORTS.map(({ key, label }) => (
            <button
              key={key}
              data-cursor-hover
              className="px-3 py-1.5 text-xs tracking-[0.2em] transition-all"
              style={{ color: sort === key ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.25)' }}
              onClick={() => setSort(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Share # search */}
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>Share #</span>
          <input
            type="number"
            placeholder="0 – 9999"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-xs w-24 outline-none"
            style={{
              color:        'rgba(255,255,255,0.8)',
              border:       'none',
              borderBottom: '0.5px solid rgba(255,255,255,0.2)',
              padding:      '4px 0',
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && search !== '') {
                router.push(`/app/share/${search}`)
              }
            }}
          />
        </div>
      </div>

      {/* ── Hovered share quick-info (right panel) ───────────────────────── */}
      {hoveredId !== null && purchaseShare === null && (
        <HoveredSharePanel
          shareId={hoveredId}
          onBuy={handleBuy}
          onView={(id) => router.push(`/app/share/${id}`)}
        />
      )}

      {/* ── Purchase confirmation panel ──────────────────────────────────── */}
      {purchaseShare !== null && purchaseData !== null && (
        <PurchasePanel
          data={purchaseData}
          onConfirm={handleConfirmPurchase}
          onCancel={handleCancel}
        />
      )}

      {/* ── Bottom stats bar ─────────────────────────────────────────────── */}
      <div
        className="absolute bottom-0 left-0 right-0 flex items-center gap-8 px-8"
        style={{ height: '48px' }}
      >
        {[
          `${shares.size.toLocaleString()} shares loaded`,
          `${recentTrades.length} recent trades`,
          'Hover tiles to inspect · Click to buy',
        ].map((text, i) => (
          <>
            {i > 0 && (
              <span
                key={`sep-${i}`}
                style={{ width: '0.5px', height: '16px', background: 'rgba(255,255,255,0.08)', flexShrink: 0 }}
              />
            )}
            <span key={text} className="text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>
              {text}
            </span>
          </>
        ))}
      </div>
    </div>
  )
}

// ── Hovered share panel ───────────────────────────────────────────────────────
function HoveredSharePanel({
  shareId,
  onBuy,
  onView,
}: {
  shareId: number
  onBuy:  (id: number) => void
  onView: (id: number) => void
}) {
  const share  = useGameStore((s) => s.shares.get(shareId))
  const colour =
    share?.side === 'p1' ? COLOURS.p1.accent :
    share?.side === 'p2' ? COLOURS.p2.accent :
    'rgba(255,255,255,0.3)'

  return (
    <div
      className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-auto"
      style={{
        width:      '200px',
        background: 'rgba(7,8,15,0.92)',
        border:     `0.5px solid ${colour}40`,
        padding:    '16px',
      }}
    >
      <p className="text-xs tracking-[0.4em] uppercase mb-4" style={{ color: colour }}>
        Share #{shareId}
      </p>

      {share ? (
        <div className="flex flex-col gap-2 mb-4">
          {[
            { label: 'Side',  value: share.side?.toUpperCase() ?? '—' },
            { label: 'Price', value: `$${share.price?.toFixed(2) ?? '—'}` },
            {
              label: 'Owner',
              value: share.owner
                ? `${share.owner.slice(0, 4)}...${share.owner.slice(-4)}`
                : '—',
            },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between">
              <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>{label}</span>
              <span className="text-xs tabular-nums" style={{ color: 'rgba(255,255,255,0.8)' }}>{value}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs mb-4" style={{ color: 'rgba(255,255,255,0.25)' }}>Unclaimed</p>
      )}

      <div className="flex flex-col gap-2">
        <button
          data-cursor-hover
          className="w-full py-2 text-xs tracking-[0.3em] uppercase transition-all"
          style={{ color: colour, border: `0.5px solid ${colour}40`, background: `${colour}08` }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background  = `${colour}18`
            e.currentTarget.style.borderColor = colour
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background  = `${colour}08`
            e.currentTarget.style.borderColor = `${colour}40`
          }}
          onClick={() => onBuy(shareId)}
        >
          Buy
        </button>
        <button
          data-cursor-hover
          className="w-full py-2 text-xs tracking-[0.2em] uppercase"
          style={{ color: 'rgba(255,255,255,0.3)' }}
          onClick={() => onView(shareId)}
        >
          View Detail →
        </button>
      </div>
    </div>
  )
}

// ── Purchase confirmation panel ───────────────────────────────────────────────
function PurchasePanel({
  data,
  onConfirm,
  onCancel,
}: {
  data: {
    shareId:     number
    share:       Share | undefined
    price:       number
    sellerGets:  number
    potGets:     number
    platformFee: number
    referralFee: number
  }
  onConfirm: () => void
  onCancel:  () => void
}) {
  const colour =
    data.share?.side === 'p1' ? COLOURS.p1.accent :
    data.share?.side === 'p2' ? COLOURS.p2.accent :
    'rgba(255,255,255,0.6)'

  const sideLabel =
    data.share?.side === 'p1' ? 'Pot 1 — The Underdog' :
    data.share?.side === 'p2' ? 'Pot 2 — The Favourite' :
    'Unclaimed Share'

  const breakdown = [
    { label: 'You pay',                                         value: `$${data.price.toFixed(2)}`,       highlight: true  },
    { label: 'Seller receives (50%)',                           value: `$${data.sellerGets.toFixed(2)}`,  highlight: false },
    { label: `${data.share?.side?.toUpperCase() ?? 'Pot'} receives (35%)`, value: `$${data.potGets.toFixed(2)}`,     highlight: false },
    { label: 'Platform fee (13%)',                              value: `$${data.platformFee.toFixed(2)}`, highlight: false },
    { label: 'Referral (2%)',                                   value: `$${data.referralFee.toFixed(2)}`, highlight: false },
  ]

  return (
    <div
      className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-auto"
      style={{ width: '260px', background: 'rgba(7,8,15,0.96)', border: `0.5px solid ${colour}60` }}
    >
      {/* Header */}
      <div style={{ padding: '16px 20px', borderBottom: '0.5px solid rgba(255,255,255,0.06)' }}>
        <p className="text-xs tracking-[0.4em] uppercase mb-1" style={{ color: colour }}>
          Acquiring Share #{data.shareId}
        </p>
        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>{sideLabel}</p>
      </div>

      {/* Breakdown */}
      <div style={{ padding: '16px 20px' }}>
        <p className="text-xs tracking-[0.3em] uppercase mb-3" style={{ color: 'rgba(255,255,255,0.2)' }}>
          Transaction Breakdown
        </p>
        {breakdown.map(({ label, value, highlight }) => (
          <div key={label} className="flex justify-between items-baseline mb-2">
            <span className="text-xs" style={{ color: highlight ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.3)' }}>
              {label}
            </span>
            <span className="text-xs tabular-nums font-medium" style={{ color: highlight ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.5)' }}>
              {value}
            </span>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div style={{ padding: '12px 20px 20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <button
          data-cursor-hover
          className="w-full py-3 text-xs tracking-[0.4em] uppercase transition-all"
          style={{ color: colour, border: `0.5px solid ${colour}`, background: `${colour}12` }}
          onMouseEnter={(e) => { e.currentTarget.style.background = `${colour}22` }}
          onMouseLeave={(e) => { e.currentTarget.style.background = `${colour}12` }}
          onClick={onConfirm}
        >
          Confirm Purchase
        </button>
        <button
          data-cursor-hover
          className="w-full py-2 text-xs tracking-[0.2em] uppercase"
          style={{ color: 'rgba(255,255,255,0.25)' }}
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
