// 아이콘을 이미지 대신 SVG 코드로 그림. 색은 부모의 color 값을 따라감(currentColor)
function Icon({ size = 28, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function BellIcon(props) {
  return (
    <Icon {...props}>
      <path d="M14 3.5a8 8 0 0 0-8 8v4.3l-1.7 3.4a1.2 1.2 0 0 0 1.1 1.8h17.2a1.2 1.2 0 0 0 1.1-1.8L22 15.8v-4.3a8 8 0 0 0-8-8Z" />
      <path d="M10.5 21.3a3.6 3.6 0 0 0 7 0" />
    </Icon>
  );
}

export function MenuIcon(props) {
  return (
    <Icon {...props}>
      <path d="M2.5 6.5h23M2.5 14h23M2.5 21.5h23" />
    </Icon>
  );
}

export function HeartIcon(props) {
  return (
    <Icon {...props}>
      <path d="M14 24S3 17.5 3 10.3A5.8 5.8 0 0 1 14 7.8a5.8 5.8 0 0 1 11 2.5C25 17.5 14 24 14 24Z" />
    </Icon>
  );
}

export function TrendUpIcon(props) {
  return (
    <Icon {...props}>
      <path d="m3 20 7-7 5 4.5L25 8M18.5 8H25v6.5" />
    </Icon>
  );
}

export function TrendDownIcon(props) {
  return (
    <Icon {...props}>
      <path d="m3 8 7 7 5-4.5L25 20M18.5 20H25v-6.5" />
    </Icon>
  );
}

export function ChevronIcon({ direction = 'left', ...props }) {
  return (
    <Icon {...props}>
      <path d={direction === 'left' ? 'm17 7-7 7 7 7' : 'm11 7 7 7-7 7'} strokeWidth="2.4" />
    </Icon>
  );
}
