import type { SVGProps } from 'react';
import { ICONS, type IconName } from './iconData';

export type IconProps = SVGProps<SVGSVGElement>;

type IconBaseProps = IconProps & { icon: IconName };

function IconBase({ icon, ...rest }: IconBaseProps) {
  const data = ICONS[icon];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${data.width} ${data.height}`}
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...rest}
      dangerouslySetInnerHTML={{ __html: data.body }}
    />
  );
}

export const IconWhatsApp = (p: IconProps) => <IconBase icon="whatsapp" {...p} />;
export const IconPhone = (p: IconProps) => <IconBase icon="phone" {...p} />;
export const IconArrowUpRight = (p: IconProps) => <IconBase icon="arrowUpRight" {...p} />;
export const IconArrowRight = (p: IconProps) => <IconBase icon="arrowRight" {...p} />;
export const IconArrowUp = (p: IconProps) => <IconBase icon="arrowUp" {...p} />;
export const IconArrowDown = (p: IconProps) => <IconBase icon="arrowDown" {...p} />;
export const IconCar = (p: IconProps) => <IconBase icon="car" {...p} />;
export const IconDevices = (p: IconProps) => <IconBase icon="monitor" {...p} />;
export const IconCup = (p: IconProps) => <IconBase icon="cup" {...p} />;
export const IconCart = (p: IconProps) => <IconBase icon="cart" {...p} />;
export const IconLayers = (p: IconProps) => <IconBase icon="layers" {...p} />;
export const IconShield = (p: IconProps) => <IconBase icon="shieldCheck" {...p} />;
export const IconMapPin = (p: IconProps) => <IconBase icon="mapPoint" {...p} />;
export const IconMail = (p: IconProps) => <IconBase icon="letter" {...p} />;
export const IconCheck = (p: IconProps) => <IconBase icon="checkCircle" {...p} />;
export const IconMenu = (p: IconProps) => <IconBase icon="hamburger" {...p} />;
export const IconClose = (p: IconProps) => <IconBase icon="closeCircle" {...p} />;
export const IconPrinter = (p: IconProps) => <IconBase icon="printer" {...p} />;
export const IconBox = (p: IconProps) => <IconBase icon="box" {...p} />;
export const IconChat = (p: IconProps) => <IconBase icon="chat" {...p} />;
export const IconDocument = (p: IconProps) => <IconBase icon="document" {...p} />;
export const IconTruck = (p: IconProps) => <IconBase icon="delivery" {...p} />;

export const INDUSTRY_ICONS = {
  car: IconCar,
  devices: IconDevices,
  cup: IconCup,
  cart: IconCart,
} as const;

export const FEATURE_ICONS = {
  printer: IconPrinter,
  shield: IconShield,
  layers: IconLayers,
} as const;

export const PROCESS_ICONS = {
  chat: IconChat,
  quote: IconDocument,
  print: IconPrinter,
  truck: IconTruck,
} as const;

export const ALL_ICONS = {
  IconWhatsApp,
  IconPhone,
  IconArrowUpRight,
  IconArrowRight,
  IconArrowUp,
  IconArrowDown,
  IconCar,
  IconDevices,
  IconCup,
  IconCart,
  IconLayers,
  IconShield,
  IconMapPin,
  IconMail,
  IconCheck,
  IconMenu,
  IconClose,
  IconPrinter,
  IconBox,
  IconChat,
  IconDocument,
  IconTruck,
} as const;
