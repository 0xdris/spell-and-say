import { avatarById } from '../lib/avatars.js';

// Animal avatar. Pupils see this instead of a photo.
export default function Avatar({ id, size = 64 }) {
  const { glyph, label } = avatarById(id);
  return (
    <span className="avatar" role="img" aria-label={label} style={{ fontSize: size * 0.7, width: size, height: size }}>
      {glyph}
    </span>
  );
}
