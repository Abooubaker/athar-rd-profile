interface AtharLogoProps {
  className?: string;
}

export function AtharLogo({ className = '' }: AtharLogoProps) {
  return (
    <svg
      viewBox="0 0 1000 1000"
      fill="currentColor"
      aria-label="ATHAR Logo"
      className={className}
    >
      {/* Top-right sweeping wing */}
      <path d="M425 240 C585 232 705 292 780 435 C842 554 888 692 926 825 C845 832 742 818 688 746 C640 682 595 545 552 430 C520 344 475 280 425 240 Z" />
      {/* Bottom-left curved wing */}
      <path d="M74 825 C148 640 242 480 375 404 C428 374 478 386 518 405 C455 512 385 636 300 738 C236 814 156 828 74 825 Z" />
      {/* Center inner blade */}
      <path d="M460 530 C542 544 614 630 656 788 C584 776 528 712 495 628 C480 590 468 558 460 530 Z" />
    </svg>
  );
}
