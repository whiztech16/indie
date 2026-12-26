type Platform =
  | "spotify"
  | "youtube"
  | "appleMusic"
  | "soundcloud"
  | "audiomack"
  | "instagram"
  | "tiktok"
  | "x";

export function PlatformIcon({ platform }: { platform: Platform }) {
  switch (platform) {
    case "spotify":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <circle cx="12" cy="12" r="10.5" fill="#1DB954" />
          <path
            d="M7.2 9.7c3.1-1 6.7-.8 9.6.8"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M7.9 12.6c2.6-.8 5.6-.6 8 .7"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M8.6 15.3c2.1-.6 4.4-.5 6.4.6"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <rect x="1.5" y="4.5" width="21" height="15" rx="4.2" fill="#FF0000" />
          <path d="M10 9l5.5 3L10 15V9Z" fill="#FFFFFF" />
        </svg>
      );
    case "appleMusic":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#FA243C" />
          <path
            d="M15.6 6.8v7.4a2.1 2.1 0 1 1-1.3-1.9V9.1l-4.2.9v5.2a2.1 2.1 0 1 1-1.3-1.9V8.5c0-.5.3-.9.8-1l5-.9c.5-.1 1 .2 1 .7Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "soundcloud":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            d="M6.2 16.5H18a3.2 3.2 0 0 0 .3-6.4 4.8 4.8 0 0 0-9.1-1.4A3.5 3.5 0 0 0 6.2 16.5Z"
            fill="#FF5500"
          />
          <path
            d="M3.2 11.7v4.3M5 10.6v5.4"
            stroke="#FF5500"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "audiomack":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            d="M2.5 13h2.2l1.6-3.8 2 7.6 2.1-9.6 2.2 10.2 1.8-6.4 1.6 3.5 1.4-2.5 1.1 1H21.5"
            fill="none"
            stroke="#FFA200"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <defs>
            <radialGradient id="ig-grad" cx="30%" cy="107%" r="150%">
              <stop offset="0%" stopColor="#FDF497" />
              <stop offset="5%" stopColor="#FDF497" />
              <stop offset="45%" stopColor="#FD5949" />
              <stop offset="60%" stopColor="#D6249F" />
              <stop offset="90%" stopColor="#285AEB" />
            </radialGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#ig-grad)" />
          <rect
            x="5.75"
            y="5.75"
            width="12.5"
            height="12.5"
            rx="3.75"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.6"
          />
          <circle cx="12" cy="12" r="3" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
          <circle cx="15.7" cy="8.3" r="0.95" fill="#FFFFFF" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#111111" />
          <path
            d="M14.3 6.2c.4 1.5 1.5 2.5 3 2.7v2.3a5.2 5.2 0 0 1-3-.9v4.2a4.1 4.1 0 1 1-3.5-4v2.3a1.9 1.9 0 1 0 1.2 1.8V6.2h2.3Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#111111" />
          <path
            d="M7.2 7h2.4l3 4 3.4-4h1.6l-4.2 4.9L18 17h-2.4l-3.2-4.3L8.7 17H7.1l4.4-5.2L7.2 7Z"
            fill="#FFFFFF"
          />
        </svg>
      );
  }
}
