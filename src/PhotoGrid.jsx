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

export default function PhotoGrid({ photos, onChange }) {
  const [uploading, setUploading] = useState(null)

  async function pickPhoto(index) {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow access to your photo library to add pictures.')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    })
    if (result.canceled) return
    const uri = result.assets[0].uri

    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      // No Cloudinary — store local URI as placeholder so UI works
      const updated = [...photos]
      updated[index] = uri
      onChange(updated)
      return
    }

    setUploading(index)
    try {
      const form = new FormData()
      form.append('file', { uri, type: 'image/jpeg', name: 'photo.jpg' })
      form.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
      const res  = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: form })
      const data = await res.json()
      if (!data.secure_url) throw new Error('Upload failed')
      const updated = [...photos]
      updated[index] = data.secure_url
      onChange(updated)
    } catch {
      Alert.alert('Upload failed', 'Could not upload photo. Check your Cloudinary credentials.')
    } finally {
      setUploading(null)
    }
  }

  function removePhoto(index) {
    const updated = [...photos]
    updated.splice(index, 1)
    onChange(updated)
  }

  const slots = Array.from({ length: 6 }, (_, i) => photos[i] ?? null)

  return (
    <View style={pg.grid}>
      {slots.map((uri, i) => (
        <View key={i} style={pg.slot}>
          {uri ? (
            <>
              <Image source={{ uri }} style={pg.image} />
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
              style={[pg.addBtn, uploading === i && { opacity: 0.5 }]}
              onPress={() => pickPhoto(i)}
              disabled={uploading !== null}
            >
              {uploading === i
                ? <ActivityIndicator size="small" color="rgba(255,255,255,0.6)" />
                : <Ionicons name="add" size={28} color="rgba(255,255,255,0.6)" />}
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
  mainBadge:     { position: 'absolute', bottom: 6, left: 6, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 },
  mainBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
})
