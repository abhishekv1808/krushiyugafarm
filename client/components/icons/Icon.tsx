import React from 'react';

export default function Icon({ name, className = 'w-6 h-6' }: { name: string; className?: string }) {
  switch (name) {
    case 'egg':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C8 2 4.5 6 4.5 9.5C4.5 13 7.5 17 12 17C16.5 17 19.5 13 19.5 9.5C19.5 6 16 2 12 2Z" fill="#F6E05E" />
        </svg>
      );
    case 'hen':
      return (
        <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 12c2-4 6-5 9-5s7 2 8 6-1 6-4 7c-3 1-6 0-8-1S3 17 3 12z" fill="#FDE68A" />
        </svg>
      );
    case 'leaf':
      return (
        <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M2 12s5-6 12-6v6l-12 6z" fill="#9CCC65" />
        </svg>
      );
    case 'muscle':
      return (
        <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <rect x="2" y="7" width="20" height="10" rx="2" fill="#FCA5A5" />
        </svg>
      );
    case 'brain':
      return (
        <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 3c3 0 5 2 5 5s2 5 2 8-2 6-5 6-7-2-9-5c-1-2-1-5 0-7s2-5 7-7z" fill="#C7F9CC" />
        </svg>
      );
    case 'shield':
      return (
        <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2l7 4v6c0 5-4 9-7 10-3-1-7-5-7-10V6l7-4z" fill="#C6F6D5" />
        </svg>
      );
    case 'cart':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 3h2l.4 2M7 13h10l3-8H6.4" stroke="#374151" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="10" cy="20" r="1" fill="#374151" />
          <circle cx="18" cy="20" r="1" fill="#374151" />
        </svg>
      );
    case 'truck':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1 3h13v13H1z" stroke="#374151" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 8h6l-1 5h-5z" stroke="#374151" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="6" cy="19" r="1" fill="#374151" />
          <circle cx="18" cy="19" r="1" fill="#374151" />
        </svg>
      );
    case 'farm':
      return (
        <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 13l4-4 4 4V21H3z" fill="#9CCC65" />
          <rect x="11" y="9" width="10" height="10" fill="#8BC34A" />
        </svg>
      );
    case 'user':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 12a4 4 0 100-8 4 4 0 000 8z" fill="#FDE68A" />
          <path d="M3 21a9 9 0 0118 0" fill="#FDE68A" />
        </svg>
      );
    default:
      return <svg className={className} />;
  }
}
