import { motion } from 'motion/react'

export default function BrandLogo({
  className = '',
  size = 'md',
  mode = 'glow',
  animated = true,
}) {
  const heights = {
    sm: 'h-9',
    md: 'h-12',
    lg: 'h-16',
    xl: 'h-24',
  }

  const modes = {
    glow: '',
    dark: '',
    glass: '',
  }

  const Image = (
    <img
      src="/caremindx-logo.png"
      alt="CareMindX - Next-gen mental care"
      className={`${heights[size] || heights.md} w-auto max-w-full object-contain drop-shadow-[0_0_12px_rgba(0,229,255,.14)]`}
    />
  )

  return animated ? (
    <motion.div
      className={`inline-flex items-center overflow-hidden ${modes[mode] || modes.glow} ${className}`}
      whileHover={{ y: -2, scale: 1.015 }}
      transition={{ duration: 0.2 }}
    >
      {Image}
    </motion.div>
  ) : (
    <div className={`inline-flex items-center overflow-hidden ${modes[mode] || modes.glow} ${className}`}>
      {Image}
    </div>
  )
}
