import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

const baseProps = (size = 20): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
});

export function BackpackIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M7.5 4.5C7.5 3.3 8.5 2.5 10 2.5C11.5 2.5 12.5 3.3 12.5 4.5" />
      <path d="M5 7.5C5 5.6 6.6 4.5 10 4.5C13.4 4.5 15 5.6 15 7.5V15.5C15 16.4 14.3 17 13.4 17H6.6C5.7 17 5 16.4 5 15.5V7.5Z" />
      <path d="M7 11.2H13V14.8H7V11.2Z" />
      <path d="M8.5 8.2H11.5" />
    </svg>
  );
}

export function LunchBagIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M7.5 5.5V4.2C7.5 3.4 8.2 2.8 9 2.8H11C11.8 2.8 12.5 3.4 12.5 4.2V5.5" />
      <path d="M4.5 6.8C4.5 6 5.1 5.5 6 5.5H14C14.9 5.5 15.5 6 15.5 6.8L16.2 15.2C16.3 16.1 15.6 16.8 14.7 16.8H5.3C4.4 16.8 3.7 16.1 3.8 15.2L4.5 6.8Z" />
      <path d="M4.3 9.5H15.7" />
    </svg>
  );
}

export function PencilCaseIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <rect x="2.8" y="6.8" width="14.4" height="7.4" rx="2.4" />
      <path d="M5 6.8L6.2 5.3H14.5" />
      <path d="M13 10.5H15" />
      <path d="M5.5 10.5H10.5" />
    </svg>
  );
}

export function TrolleyBagIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M8.2 5.5V2.8H11.8V5.5" />
      <rect x="5.5" y="5.5" width="9" height="9.8" rx="1.8" />
      <path d="M7.5 8.8H12.5" />
      <circle cx="7.2" cy="16.8" r="1.1" />
      <circle cx="12.8" cy="16.8" r="1.1" />
    </svg>
  );
}

export function PencilIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M13.2 3.5L16.5 6.8L7.2 16.1L3.3 16.7L3.9 12.8L13.2 3.5Z" />
      <path d="M11.3 5.4L14.6 8.7" />
    </svg>
  );
}

export function RulerIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M3.2 13.6L13.6 3.2L16.8 6.4L6.4 16.8L3.2 13.6Z" />
      <path d="M6.4 10.4L7.9 11.9" />
      <path d="M8.6 8.2L10.1 9.7" />
      <path d="M10.8 6L12.3 7.5" />
    </svg>
  );
}

export function BellIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M5.2 9.2C5.2 6.4 7.3 4.3 10 4.3C12.7 4.3 14.8 6.4 14.8 9.2V12.8L16.4 14.5H3.6L5.2 12.8V9.2Z" />
      <path d="M8.4 14.6C8.6 15.8 9.2 16.5 10 16.5C10.8 16.5 11.4 15.8 11.6 14.6" />
      <path d="M10 2.8V4.2" />
    </svg>
  );
}

export function BookIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M4.2 4.2C4.2 3.5 4.8 3 5.5 3H15.2V15.5H5.5C4.8 15.5 4.2 16 4.2 16.8V4.2Z" />
      <path d="M4.2 16.5C4.2 15.9 4.7 15.5 5.4 15.5H15.2V17.2H5.4C4.7 17.2 4.2 16.9 4.2 16.5Z" />
      <path d="M7.5 6.8H12.5" />
    </svg>
  );
}

export function AppleIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M10 6.2C7.2 5.4 4.5 7.4 4.5 10.6C4.5 13.8 6.8 16.8 9 16.8C9.6 16.8 9.8 16.4 10 16.4C10.2 16.4 10.4 16.8 11 16.8C13.2 16.8 15.5 13.8 15.5 10.6C15.5 7.4 12.8 5.4 10 6.2Z" />
      <path d="M10 6.1C10 4.5 10.8 3.3 12.2 2.8" />
      <path d="M10 4.2C8.6 3.2 7.2 3.4 6.6 4.4" />
    </svg>
  );
}

export function StarDoodleIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M10 2.8L12.1 7.4L17 8L13.3 11.4L14.3 16.4L10 13.9L5.7 16.4L6.7 11.4L3 8L7.9 7.4L10 2.8Z" />
    </svg>
  );
}

export function SearchIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <circle cx="8.75" cy="8.75" r="5.25" />
      <path d="M12.75 12.75L16.5 16.5" />
    </svg>
  );
}

export function PinIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M10 17.25C10 17.25 15 12.75 15 8.5C15 5.74 12.76 3.5 10 3.5C7.24 3.5 5 5.74 5 8.5C5 12.75 10 17.25 10 17.25Z" />
      <circle cx="10" cy="8.5" r="1.75" />
    </svg>
  );
}

export function CartIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M2.5 3.75H4.5L6.25 12.75H15.25L17 6.25H5.25" />
      <circle cx="7.25" cy="16" r="1.25" />
      <circle cx="14.25" cy="16" r="1.25" />
    </svg>
  );
}

export function UserIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <circle cx="10" cy="6.75" r="3.25" />
      <path d="M3.75 16.75C4.5 13.75 6.85 12.25 10 12.25C13.15 12.25 15.5 13.75 16.25 16.75" />
    </svg>
  );
}

export function MenuIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M3.25 5.5H16.75" />
      <path d="M3.25 10H16.75" />
      <path d="M3.25 14.5H16.75" />
    </svg>
  );
}

export function CloseIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M4.75 4.75L15.25 15.25" />
      <path d="M15.25 4.75L4.75 15.25" />
    </svg>
  );
}

export function ArrowRightIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M3.75 10H16.25" />
      <path d="M11.5 5.25L16.25 10L11.5 14.75" />
    </svg>
  );
}

export function ArrowLeftIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M16.25 10H3.75" />
      <path d="M8.5 5.25L3.75 10L8.5 14.75" />
    </svg>
  );
}

export function CameraIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M3.25 6.75H5.75L7 4.75H13L14.25 6.75H16.75V15.5H3.25V6.75Z" />
      <circle cx="10" cy="11" r="2.75" />
    </svg>
  );
}

export function PlusIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M10 4.25V15.75" />
      <path d="M4.25 10H15.75" />
    </svg>
  );
}

export function MinusIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M4.25 10H15.75" />
    </svg>
  );
}

export function CheckIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M4.25 10.5L8 14.25L15.75 6" />
    </svg>
  );
}

export function PhoneIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M4.5 3.75H7.5L8.75 7.25L7 8.5C7.9 10.35 9.4 11.85 11.25 12.75L12.5 11L16 12.25V15.25C16 16.08 15.33 16.75 14.5 16.75C8.56 16.38 3.62 11.44 3.25 5.5C3.25 4.53 3.82 3.75 4.5 3.75Z" />
    </svg>
  );
}

export function UsersIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <circle cx="7.75" cy="7" r="2.5" />
      <path d="M2.75 16C3.3 13.6 5.15 12.25 7.75 12.25C10.35 12.25 12.2 13.6 12.75 16" />
      <circle cx="13.75" cy="7.5" r="2" />
      <path d="M14.25 12.5C15.95 12.8 17 13.95 17.4 16" />
    </svg>
  );
}

export function ReceiptIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M5 3.25H15V16.75L12.5 15.25L10 16.75L7.5 15.25L5 16.75V3.25Z" />
      <path d="M7.75 7.25H12.25" />
      <path d="M7.75 10.5H12.25" />
    </svg>
  );
}

export function AlertIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <circle cx="10" cy="10" r="7" />
      <path d="M10 6.75V10.5" />
      <path d="M10 13.25H10.01" />
    </svg>
  );
}

export function TrashIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M3.75 5.5H16.25" />
      <path d="M7.5 5.5V3.75C7.5 3.34 7.84 3 8.25 3H11.75C12.16 3 12.5 3.34 12.5 3.75V5.5" />
      <path d="M5.25 5.5L6 15.75C6.06 16.46 6.65 17 7.36 17H12.64C13.35 17 13.94 16.46 14 15.75L14.75 5.5" />
      <path d="M8.5 8.75V13.75" />
      <path d="M11.5 8.75V13.75" />
    </svg>
  );
}

export function HeartIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M10 16.5C10 16.5 3.5 12.25 3.5 7.75C3.5 5.65 5.15 4 7.15 4C8.4 4 9.45 4.65 10 5.6C10.55 4.65 11.6 4 12.85 4C14.85 4 16.5 5.65 16.5 7.75C16.5 12.25 10 16.5 10 16.5Z" />
    </svg>
  );
}

export function SlidersIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M3.5 6H16.5" />
      <circle cx="7.5" cy="6" r="1.75" fill="var(--bg-surface)" />
      <path d="M3.5 10H16.5" />
      <circle cx="13" cy="10" r="1.75" fill="var(--bg-surface)" />
      <path d="M3.5 14H16.5" />
      <circle cx="6.5" cy="14" r="1.75" fill="var(--bg-surface)" />
    </svg>
  );
}

export function ShieldCheckIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M10 2.75L16 5.25V9.5C16 13.35 13.45 16.25 10 17.25C6.55 16.25 4 13.35 4 9.5V5.25L10 2.75Z" />
      <path d="M7.5 10.25L9.25 12L12.75 8.25" />
    </svg>
  );
}

export function LogOutIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M8.5 3.5H5C4.17 3.5 3.5 4.17 3.5 5V15C3.5 15.83 4.17 16.5 5 16.5H8.5" />
      <path d="M13 6.75L16.5 10L13 13.25" />
      <path d="M8 10H16.25" />
    </svg>
  );
}

export function ChevronDownIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M5.5 7.75L10 12.25L14.5 7.75" />
    </svg>
  );
}

export function InfoIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <circle cx="10" cy="10" r="7" />
      <path d="M10 9.25V13.5" />
      <path d="M10 6.5H10.01" />
    </svg>
  );
}

export function WarningIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M10 3.25L17 15.75H3L10 3.25Z" />
      <path d="M10 8V11.25" />
      <path d="M10 13.5H10.01" />
    </svg>
  );
}

export function CheckCircleIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <circle cx="10" cy="10" r="7" />
      <path d="M7 10.25L9.1 12.35L13.25 8" />
    </svg>
  );
}

export function UndoIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M6.5 6.25L3.5 9.25L6.5 12.25" />
      <path d="M3.75 9.25H11.5C14.12 9.25 16.25 11.15 16.25 13.5C16.25 14.4 15.95 15.2 15.4 15.85" />
    </svg>
  );
}

export function HomePinIcon({ size, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} {...props}>
      <path d="M3.5 9.25L10 3.75L16.5 9.25" />
      <path d="M5.25 8V16.25H14.75V8" />
      <path d="M8.25 16.25V11.75H11.75V16.25" />
    </svg>
  );
}
