import {
  AppWindow, Check, ChevronDown, Cloud, Compass, Database, Headset, LayoutTemplate, Lock, Mail, Megaphone, Menu,
  Network, Phone, RefreshCw, Search, Server, Shield, ShoppingCart, Smartphone, Truck, Wrench, X, MapPin, Clock,
  Minus, Plus, Info, Printer, ArrowLeft, ArrowUpRight, Calculator, MessageCircle, Send, type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  layout: LayoutTemplate, cart: ShoppingCart, smartphone: Smartphone, appWindow: AppWindow, refresh: RefreshCw,
  server: Server, database: Database, cloud: Cloud, megaphone: Megaphone, search: Search, compass: Compass,
  network: Network, wrench: Wrench, phone: Phone, lock: Lock, mail: Mail, shield: Shield, truck: Truck,
  headset: Headset, check: Check, chevronDown: ChevronDown, menu: Menu, x: X, mapPin: MapPin, clock: Clock,
  minus: Minus, plus: Plus, info: Info, printer: Printer, arrowLeft: ArrowLeft, arrowUpRight: ArrowUpRight, calculator: Calculator, message: MessageCircle, send: Send,
};

export function Icon({ name, className = "h-5 w-5", strokeWidth = 1.75 }: { name: string; className?: string; strokeWidth?: number }) {
  const C = icons[name] ?? Info;
  return <C className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
