"use client"

import {
  Atom,
  BarChart3,
  Boxes,
  Brain,
  Cloud,
  Code2,
  Cog,
  Compass,
  Cpu,
  Database,
  Flame,
  FlaskConical,
  Gem,
  Globe,
  Layers,
  Palette,
  Server,
  Shield,
  Smartphone,
  Terminal,
  Workflow,
  Zap,
} from "lucide-react"

interface StackIconProps {
  iconKey: string
  className?: string
}

export function StackIcon({ iconKey, className = "h-7 w-7" }: StackIconProps) {
  switch (iconKey) {
    case "layers":
      return <Layers className={className} />
    case "atom":
      return <Atom className={className} />
    case "compass":
      return <Compass className={className} />
    case "shield":
      return <Shield className={className} />
    case "flame":
      return <Flame className={className} />
    case "palette":
      return <Palette className={className} />
    case "server":
      return <Server className={className} />
    case "zap":
      return <Zap className={className} />
    case "database":
      return <Database className={className} />
    case "flask":
      return <FlaskConical className={className} />
    case "cpu":
      return <Cpu className={className} />
    case "boxes":
      return <Boxes className={className} />
    case "globe":
      return <Globe className={className} />
    case "gem":
      return <Gem className={className} />
    case "cog":
      return <Cog className={className} />
    case "workflow":
      return <Workflow className={className} />
    case "smartphone":
      return <Smartphone className={className} />
    case "brain":
      return <Brain className={className} />
    case "bar-chart":
      return <BarChart3 className={className} />
    case "cloud":
      return <Cloud className={className} />
    case "terminal":
      return <Terminal className={className} />
    default:
      return <Code2 className={className} />
  }
}
