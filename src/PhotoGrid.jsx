import { useState } from 'react'
import { View, Image, TouchableOpacity, ActivityIndicator, Text, StyleSheet, Alert } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { CARD_GRADIENT } from './colors'

// ─── Cloudinary config — fill in after creating a free account ───────────────
// https://cloudinary.com → Dashboard → Cloud name
// Settings → Upload → Upload presets → Add unsigned preset
export const CLOUDINARY_CLOUD_NAME  = ''   // e.g. 'dxyz1234'
const CLOUDINARY_UPLOAD_PRESET = '' // e.g. 'nephearts_unsigned'
// ─────────────────────────────────────────────────────────────────────────────

const MAX_PHOTOS = 6

export default function PhotoGrid({ photos, onChange }) {
  const [uploadingIndices, setUploadingIndices] = useState([])

  async function pickPhotos() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow access to your photo library to add pictures.')
      return
    }

    const remainingSlots = MAX_PHOTOS - photos.length
    if (remainingSlots <= 0) return

    // No allowsEditing/aspect — that combination forces iOS to fall back to the
    // old, much slower UIImagePickerController and also disables multi-select.
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsMultipleSelection: true,
      selectionLimit: remainingSlots,
    })
    if (result.canceled || !result.assets?.length) return

    const newUris = result.assets.map(a => a.uri)
    const startIndex = photos.length

    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      // No Cloudinary — store local URIs as placeholders so UI works
      onChange([...photos, ...newUris])
      return
    }

    onChange([...photos, ...newUris])
    const newIndices = newUris.map((_, i) => startIndex + i)
    setUploadingIndices(prev => [...prev, ...newIndices])

    let anyFailed = false
    await Promise.all(newUris.map(async (uri, i) => {
      const targetIndex = startIndex + i
      try {
        const form = new FormData()
        form.append('file', { uri, type: 'image/jpeg', name: 'photo.jpg' })
        form.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
        const res  = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: form })
        const data = await res.json()
        if (!data.secure_url) throw new Error('Upload failed')
        onChange(prev => {
          const updated = [...prev]
          updated[targetIndex] = data.secure_url
          return updated
        })
      } catch {
        anyFailed = true
      } finally {
        setUploadingIndices(prev => prev.filter(idx => idx !== targetIndex))
      }
    }))
    if (anyFailed) Alert.alert('Upload failed', 'One or more photos could not be uploaded. Check your Cloudinary credentials.')
  }

  function removePhoto(index) {
    const updated = [...photos]
    updated.splice(index, 1)
    onChange(updated)
  }

  const slots = Array.from({ length: MAX_PHOTOS }, (_, i) => photos[i] ?? null)
  const isUploading = uploadingIndices.length > 0

  return (
    <View style={pg.grid}>
      {slots.map((uri, i) => (
        <View key={i} style={pg.slot}>
          {uri ? (
            <>
              <Image source={{ uri }} style={pg.image} />
              {uploadingIndices.includes(i) && (
                <View style={pg.uploadingOverlay}><ActivityIndicator size="small" color="#fff" /></View>
              )}
              <TouchableOpacity style={pg.removeBtn} onPress={() => removePhoto(i)}>
                <Ionicons name="close-circle" size={22} color="#fff" />
              </TouchableOpacity>
              {i === 0 && (
                <LinearGradient colors={CARD_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={pg.mainBadge}>
                  <Text style={pg.mainBadgeText}>Main</Text>
                </LinearGradient>
              )}
            </>
          ) : (
            <TouchableOpacity
              style={[pg.addBtn, isUploading && { opacity: 0.5 }]}
              onPress={pickPhotos}
              disabled={isUploading}
            >
              <Ionicons name="add" size={28} color="rgba(255,255,255,0.6)" />
            </TouchableOpacity>
          )}
        </View>
      ))}
    </View>
  )
}

const pg = StyleSheet.create({
  grid:          { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot:          { width: '31%', aspectRatio: 3/4, borderRadius: 14, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)' },
  image:         { width: '100%', height: '100%' },
  addBtn:        { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.22)', borderRadius: 14, borderStyle: 'dashed' },
  removeBtn:     { position: 'absolute', top: 4, right: 4, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 4, elevation: 4 },
  uploadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(13,27,42,0.55)', alignItems: 'center', justifyContent: 'center' },
  mainBadge:     { position: 'absolute', bottom: 6, left: 6, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 },
  mainBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
})
