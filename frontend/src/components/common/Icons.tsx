import React from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  LogOut,
  Calendar,
  Check,
  LayoutDashboard,
  Building,
  Settings,
  Clipboard,
  Building2,
  Tag,
  DollarSign,
  MapPin,
  Users,
  CheckCircle2,
  XCircle,
} from 'lucide-react'


interface IconProps {
  size?: number
  color?: string
  className?: string
}


export const PlusIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <Plus size={size} color={color} className={className} />
)

export const EditIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <Pencil size={size} color={color} className={className} />
)

export const TrashIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <Trash2 size={size} color={color} className={className} />
)

export const CloseIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <X size={size} color={color} className={className} />
)

export const LogoutIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <LogOut size={size} color={color} className={className} />
)

export const CalendarIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <Calendar size={size} color={color} className={className} />
)

export const CheckIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <Check size={size} color={color} className={className} />
)

export const XIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <X size={size} color={color} className={className} />
)

export const DashboardIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <LayoutDashboard size={size} color={color} className={className} />
)

export const BuildingIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <Building size={size} color={color} className={className} />
)

export const SettingsIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <Settings size={size} color={color} className={className} />
)

export const ClipboardIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <Clipboard size={size} color={color} className={className} />
)

export const Building2Icon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <Building2 size={size} color={color} className={className} />
)

export const TagIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <Tag size={size} color={color} className={className} />
)

export const DollarIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <DollarSign size={size} color={color} className={className} />
)

export const MapPinIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <MapPin size={size} color={color} className={className} />
)

export const UsersIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <Users size={size} color={color} className={className} />
)

export const CheckCircleIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <CheckCircle2 size={size} color={color} className={className} />
)

export const XCircleIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <XCircle size={size} color={color} className={className} />
)


export const MeetingTableIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect x="9" y="7" width="6" height="10" rx="1.5" fill="none" stroke={color} strokeWidth="2" />
    <circle cx="12" cy="12" r="0.8" fill={color} />
    <circle cx="12" cy="3" r="2" fill="none" stroke={color} strokeWidth="2" />
    <circle cx="12" cy="21" r="2" fill="none" stroke={color} strokeWidth="2" />
    <circle cx="3" cy="9" r="2" fill="none" stroke={color} strokeWidth="2" />
    <circle cx="3" cy="15" r="2" fill="none" stroke={color} strokeWidth="2" />
    <circle cx="21" cy="9" r="2" fill="none" stroke={color} strokeWidth="2" />
    <circle cx="21" cy="15" r="2" fill="none" stroke={color} strokeWidth="2" />
  </svg>
)
