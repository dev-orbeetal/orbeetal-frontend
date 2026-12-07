function Icon({ size = 20, className, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      {children}
    </svg>
  );
}

export function LinkedInIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4.7 3.3A2.2 2.2 0 1 1 2.5 5.5 2.2 2.2 0 0 1 4.7 3.3zM2.8 8.7h3.4V21H2.8zM9.2 8.7h3.3v1.7h.1a3.6 3.6 0 0 1 3.2-1.8c3.4 0 4 2.2 4 5.1V21h-3.4v-6.4c0-1.5 0-3.5-2.1-3.5s-2.4 1.7-2.4 3.4V21H9.2z" />
    </Icon>
  );
}

export function FacebookIcon(props) {
  return (
    <Icon {...props}>
      <path d="M14.5 8.5V6.8c0-.7.2-1.1 1.2-1.1H17V3h-2.2C11.9 3 11 4.4 11 6.6v1.9H9v2.7h2V21h3.2v-9.8h2.2l.3-2.7z" />
    </Icon>
  );
}

export function WhatsAppIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12.1 3.2A8.7 8.7 0 0 0 4.6 16.3L3.4 20.6l4.4-1.2a8.7 8.7 0 0 0 4.2 1.1h.1a8.7 8.7 0 0 0 0-17.4zm0 15.9h-.1a7.2 7.2 0 0 1-3.7-1l-.3-.2-2.6.7.7-2.5-.2-.3a7.2 7.2 0 1 1 6.2 3.3zm4-5.4c-.2-.1-1.3-.6-1.5-.7s-.3-.1-.5.1-.5.7-.7.8-.2.2-.4.1a5.9 5.9 0 0 1-1.7-1.1 6.5 6.5 0 0 1-1.2-1.5c-.1-.2 0-.3.1-.4l.3-.4.2-.3a.5.5 0 0 0 0-.5c0-.1-.5-1.1-.6-1.5s-.4-.4-.5-.4h-.4a.8.8 0 0 0-.6.3 2.4 2.4 0 0 0-.8 1.8 4.2 4.2 0 0 0 .9 2.2 9.6 9.6 0 0 0 3.6 3.2 4 4 0 0 0 2.5.7 2.1 2.1 0 0 0 1.4-.7 1.7 1.7 0 0 0 .4-1.2c0-.1 0-.3-.2-.4z" />
    </Icon>
  );
}
