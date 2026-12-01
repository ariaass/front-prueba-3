import { useState } from 'react';
import { Package } from 'lucide-react';
export default function ProductImage({ src, name, className = '' }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`product-photo ${className}`}>
      {src && !failed ? (
        <img src={src} alt={name} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <Package size={55} strokeWidth={1} aria-label={name} />
      )}
    </div>
  );
}
