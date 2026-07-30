import AsyncStorage from '@react-native-async-storage/async-storage'

const BASE = 'https://apply-swap-induced-euro.trycloudflare.com/api'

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
  login:       (body)   => req('POST', '/auth/login', body),
  register:    (body)   => req('POST', '/auth/register', body),
  me:          ()       => req('GET',  '/profiles/me'),
  updateMe:    (body)   => req('PUT',  '/profiles/me', body),
  discover:    (params) => req('GET',  `/discover?${new URLSearchParams(params)}`),
  like:        (id)     => req('POST', `/likes/${id}`, { action: 'like' }),
  pass:        (id)     => req('POST', `/likes/${id}`, { action: 'pass' }),
  matches:     ()       => req('GET',  '/matches'),
  messages:    (id)     => req('GET',  `/messages/${id}`),
  sendMessage: (id, text) => req('POST', `/messages/${id}`, { text }),
  userProfile: (id)     => req('GET',  `/users/${id}`),
}
