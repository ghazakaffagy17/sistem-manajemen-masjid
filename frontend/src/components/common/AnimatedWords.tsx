import React from 'react';

interface AnimatedWordsProps {
  text: string;
  /** Tag HTML pembungkus (default: span) */
  as?: React.ElementType;
  className?: string;
  /** Jeda awal animasi (detik) */
  delay?: number;
  /** Selisih waktu antar kata (detik) */
  step?: number;
}

/**
 * Menampilkan teks dengan animasi muncul kata per kata.
 * Teks lengkap tetap tersedia untuk pembaca layar (sr-only), sedangkan kata-kata animasi disembunyikan dari aksesibilitas.
 * Animasi ditahan otomatis selama intro IMARUNA berjalan dan dimatikan pada reduced motion (lihat index.css).
 */
export const AnimatedWords: React.FC<AnimatedWordsProps> = ({
  text,
  as: Tag = 'span',
  className,
  delay = 0,
  step = 0.07,
}) => {
  const words = text.trim().split(/\s+/);

  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <React.Fragment key={`${word}-${index}`}>
            {index > 0 && ' '}
            <span
              className="imaruna-word"
              style={{ animationDelay: `${(delay + index * step).toFixed(2)}s` }}
            >
              {word}
            </span>
          </React.Fragment>
        ))}
      </span>
    </Tag>
  );
};

