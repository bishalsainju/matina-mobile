import AsyncStorage from '@react-native-async-storage/async-storage'

const BASE = 'https://nephearts-server.vercel.app/api'

async function req(method, path, body) {
  const token = await AsyncStorage.getItem('nh_token')
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export const api = {
  login:       (body)        => req('POST',  '/auth/login', body),
  register:    (body)        => req('POST',  '/auth/register', body),
  socialAuth:  (body)        => req('POST',  '/auth/social', body),
  me:          ()            => req('GET',   '/auth/me'),
  updateMe:    (body)        => req('PATCH', '/profiles/me', body),
  discover:    (params)      => req('GET',   `/discover?${new URLSearchParams(params)}`),
  like:        (id)          => req('POST',  '/likes', { to_user_id: id, action: 'like' }),
  pass:        (id)          => req('POST',  '/likes', { to_user_id: id, action: 'pass' }),
  superLike:   (id)          => req('POST',  '/likes', { to_user_id: id, action: 'super_like' }),
  likedMe:     ()            => req('GET',   '/likes/liked-me'),
  matches:     ()            => req('GET',   '/matches'),
  messages:    (id)          => req('GET',   `/messages/${id}`),
  sendMessage: (id, text)    => req('POST',  `/messages/${id}`, { content: text }),
  userProfile: (id)          => req('GET',   `/users/${id}`),
  iLiked:      ()            => req('GET',   '/likes/i-liked'),
}
