// ─── Cloudinary config — fill in after creating a free account ───────────────
// https://cloudinary.com → Dashboard → Cloud name
// Settings → Upload → Upload presets → Add unsigned preset
export const CLOUDINARY_CLOUD_NAME  = ''   // e.g. 'dxyz1234'
const CLOUDINARY_UPLOAD_PRESET = '' // e.g. 'nephearts_unsigned'
// ─────────────────────────────────────────────────────────────────────────────

// Uploads a local photo URI to Cloudinary and returns the hosted URL. Falls
// back to returning the local URI unchanged when Cloudinary isn't configured,
// so the rest of the app always deals with "whatever URL/URI the photo lives
// at" rather than caring which case it is.
export async function uploadPhoto(uri) {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) return uri

  const form = new FormData()
  form.append('file', { uri, type: 'image/jpeg', name: 'photo.jpg' })
  form.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: form })
  const data = await res.json()
  if (!data.secure_url) throw new Error('Upload failed')
  return data.secure_url
}
