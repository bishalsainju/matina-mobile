import { useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";

// ─── OAuth credentials — fill these in after setting up your developer apps ──
//
// Google → https://console.cloud.google.com
//   APIs & Services → Credentials → Create OAuth 2.0 Client IDs
//   • iOS client:     Application type "iOS",     Bundle ID: com.anonymous.NepConnectMobile
//   • Android client: Application type "Android", Package: com.anonymous.NepConnectMobile
//   • Web client:     Application type "Web"      (needed even for mobile apps)
const GOOGLE_IOS_CLIENT_ID =
  "1016749711114-p5jojkjdsu5qsrgv4r0snqhkl7t4oq05.apps.googleusercontent.com"; // e.g. '12345-abc.apps.googleusercontent.com'
const GOOGLE_ANDROID_CLIENT_ID = ""; // e.g. '12345-xyz.apps.googleusercontent.com'
const GOOGLE_WEB_CLIENT_ID =
  "1016749711114-o8fn7jggi74sos7r8mftgj5l3l3c2tea.apps.googleusercontent.com"; // e.g. '12345-web.apps.googleusercontent.com'

// Facebook → https://developers.facebook.com → My Apps → Create App → Consumer
//   Add "Facebook Login" product → Settings → Basic → copy App ID
const FACEBOOK_APP_ID = ""; // e.g. '1234567890123456'

// Apple Sign-In works automatically on iOS once you have an Apple Developer
// account ($99/yr) and the expo-apple-authentication plugin is active (already added).
// ─────────────────────────────────────────────────────────────────────────────

WebBrowser.maybeCompleteAuthSession();

export default function SocialButtons({ onAuth, loading }) {
  const [googleReq, googleRes, googlePrompt] = Google.useAuthRequest({
    iosClientId: GOOGLE_IOS_CLIENT_ID || undefined,
    androidClientId: GOOGLE_ANDROID_CLIENT_ID || undefined,
    webClientId: GOOGLE_WEB_CLIENT_ID || undefined,
  });

  useEffect(() => {
    if (googleRes?.type === "success") {
      const token = googleRes.authentication?.accessToken;
      if (token) onAuth({ provider: "google", token });
    }
  }, [googleRes]);

  async function handleApple() {
    try {
      const Apple = require("expo-apple-authentication");
      const credential = await Apple.signInAsync({
        requestedScopes: [
          Apple.AppleAuthenticationScope.FULL_NAME,
          Apple.AppleAuthenticationScope.EMAIL,
        ],
      });
      const name =
        [credential.fullName?.givenName, credential.fullName?.familyName]
          .filter(Boolean)
          .join(" ") || null;
      onAuth({
        provider: "apple",
        token: credential.identityToken,
        name,
        email: credential.email,
      });
    } catch (e) {
      if (e.code !== "ERR_REQUEST_CANCELED") {
        Alert.alert("Apple Sign-In failed", e.message);
      }
    }
  }

  function notConfigured(provider) {
    Alert.alert(
      `${provider} not configured`,
      `Add your ${provider} credentials to src/SocialButtons.jsx to enable this.`,
    );
  }

  return (
    <View>
      <View style={s.divider}>
        <View style={s.line} />
        <Text style={s.dividerText}>or continue with</Text>
        <View style={s.line} />
      </View>

      {/* Google */}
      <TouchableOpacity
        style={s.btn}
        activeOpacity={0.75}
        disabled={loading}
        onPress={() => {
          if (!GOOGLE_IOS_CLIENT_ID && !GOOGLE_ANDROID_CLIENT_ID)
            return notConfigured("Google");
          googlePrompt();
        }}
      >
        <BlurView intensity={25} tint="light" style={StyleSheet.absoluteFill} />
        <View style={s.btnTint} />
        <Ionicons name="logo-google" size={19} color="#EA4335" style={s.icon} />
        <Text style={s.btnText}>Continue with Google</Text>
      </TouchableOpacity>

      {/* Facebook — hidden until FACEBOOK_APP_ID is configured */}
      {!!FACEBOOK_APP_ID && (
        <TouchableOpacity
          style={[s.btn, { borderColor: "#1877F2" }]}
          activeOpacity={0.75}
          disabled={loading}
          onPress={() => fbPrompt()}
        >
          <BlurView intensity={25} tint="light" style={StyleSheet.absoluteFill} />
          <View style={s.btnTint} />
          <Ionicons
            name="logo-facebook"
            size={21}
            color="#1877F2"
            style={s.icon}
          />
          <Text style={s.btnText}>Continue with Facebook</Text>
        </TouchableOpacity>
      )}

      {/* Apple — iOS only */}
      {Platform.OS === "ios" && (
        <TouchableOpacity
          style={[s.btn, { backgroundColor: "#000", borderColor: "#000" }]}
          activeOpacity={0.75}
          disabled={loading}
          onPress={handleApple}
        >
          <Ionicons name="logo-apple" size={20} color="#fff" style={s.icon} />
          <Text style={[s.btnText, { color: "#fff" }]}>
            Continue with Apple
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 20 },
  line: { flex: 1, height: 1, backgroundColor: "rgba(255,255,255,0.1)" },
  dividerText: {
    marginHorizontal: 12,
    fontSize: 13,
    color: "rgba(255,255,255,0.5)",
    fontWeight: "500",
  },

  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    borderRadius: 12,
    paddingVertical: 13,
    marginBottom: 12,
    overflow: "hidden",
  },
  btnTint: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(255,255,255,0.08)" },
  icon: { marginRight: 10 },
  btnText: { fontSize: 15, fontWeight: "600", color: "#fff" },
});
