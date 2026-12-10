import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { Badge } from '@/components/ui'
import type { Tone } from '@/components/ui'
import { cn } from '@/lib/utils'

export interface ChainNode {
  id: string
  label: string
  sublabel?: string
  to: string
  accent?: string
  tone?: Tone
}

/** Reusable client → mandate → project navigation chain. */
export function RelationshipChain({ nodes, className }: { nodes: ChainNode[]; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2 sm:flex-row sm:items-stretch', className)}>
      {nodes.map((node, index) => (
        <motion.div
          key={`${node.id}-${index}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: index * 0.06 }}
          className="flex flex-1 items-center gap-2"
        >
          <Link
            to={node.to}
            className="surface group flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-3 py-2.5 transition-colors hover:border-cyan-400/35"
          >
            <span
              className="grid size-8 shrink-0 place-items-center rounded-md text-[10px] font-bold"
              style={{ backgroundColor: `${node.accent ?? '#22D3EE'}22`, color: node.accent ?? '#22D3EE' }}
            >
              {node.label.slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-medium text-mist-100 group-hover:text-white">{node.label}</span>
              {node.sublabel ? <span className="block truncate text-[10px] text-mist-500">{node.sublabel}</span> : null}
            </span>
            <Badge tone={node.tone ?? 'neutral'} className="hidden shrink-0 text-[9px] uppercase xl:inline-flex">
              {node.sublabel ? String(index + 1) : '→'}
            </Badge>
            <ArrowRight className="size-3.5 shrink-0 text-mist-600 transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-300" />
          </Link>
          {index < nodes.length - 1 ? <ArrowRight className="hidden size-3.5 shrink-0 -rotate-90 text-mist-600 sm:block sm:rotate-0" /> : null}
        </motion.div>
      ))}
    </div>
  )
}
