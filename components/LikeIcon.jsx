import Svg, { Defs, LinearGradient, RadialGradient, Stop, Path } from 'react-native-svg'

const MARK_D = "M82.9848 1.43752C114.539 -1.6845 151.742 11.6964 187.916 48.3692L188.273 48.0166L188.624 48.374C224.083 13.4134 264.531 0.182272 299.289 3.72658C334.047 7.27101 363.14 27.5864 375.958 59.7901C388.778 91.9974 385.356 136.196 354.859 187.547C324.39 238.851 266.911 297.257 171.706 357.88L147.633 342.475C227.5 281 273.179 226.483 297.646 182.492C322.167 138.405 324.488 104.087 314.754 80.9756C305.014 57.8486 283.251 46.0668 259.921 46.9971C236.593 47.9276 211.712 61.5595 195.633 89.1953C194.398 91.318 191.849 92.6609 189.508 93.4737C188.352 93.8752 187.273 94.1388 186.485 94.3008C186.091 94.3816 185.77 94.4365 185.549 94.4717C185.439 94.4893 185.353 94.5027 185.295 94.5108C185.285 94.5122 185.276 94.513 185.268 94.5138C185.261 94.5144 185.256 94.515 185.25 94.5156C185.247 94.5155 185.243 94.5154 185.239 94.5152C185.234 94.5151 185.229 94.515 185.224 94.5147C185.177 94.512 185.102 94.5077 185.013 94.501C184.829 94.487 184.56 94.4624 184.229 94.4219C183.566 94.3406 182.654 94.194 181.663 93.9346C179.656 93.4093 177.424 92.4465 176.178 90.7246C162.338 71.6005 141.37 61.0428 121.097 58.9141C100.833 56.7866 81.1824 63.0787 70.0571 77.7647C58.9182 92.4688 56.4376 115.433 70.1928 146.4C83.9099 177.281 113.798 216.196 167.516 263.02L129.235 296.884C5.37851 211.509 -15.8564 112.744 11.6625 53.7295C25.4381 24.1882 51.4335 4.55945 82.9848 1.43752Z"

let uid = 0

// The brand heart/ribbon mark, as a true vector (react-native-svg), used
// everywhere a "like"/dating-intent glyph is shown instead of a generic
// Ionicons heart. Default renders a solid tint (for nav/chip/button-sized
// uses); pass `gradient` for the full-color brand-gradient "velvet" mark
// (hero logos, celebratory moments) with its signature glossy highlight.
export default function LikeIcon({ size = 18, color = '#fff', gradient = false, style }) {
  const id = (uid++).toString()
  const gradId = `likeGrad${id}`
  const shineId = `likeShine${id}`

  return (
    <Svg width={size} height={size * (360 / 384)} viewBox="0 0 384 360" style={style}>
      {gradient && (
        <Defs>
          <LinearGradient id={gradId} x1="192" y1="0" x2="192" y2="359" gradientUnits="userSpaceOnUse">
            <Stop offset="0.05" stopColor="#E31C5F" />
            <Stop offset="1" stopColor="#2B0713" />
          </LinearGradient>
          <RadialGradient id={shineId} cx="30%" cy="22%" r="55%">
            <Stop offset="0" stopColor="#FF4D6D" stopOpacity={0.55} />
            <Stop offset="1" stopColor="#FF4D6D" stopOpacity={0} />
          </RadialGradient>
        </Defs>
      )}
      <Path fillRule="evenodd" clipRule="evenodd" d={MARK_D} fill={gradient ? `url(#${gradId})` : color} />
      {gradient && <Path fillRule="evenodd" clipRule="evenodd" d={MARK_D} fill={`url(#${shineId})`} />}
    </Svg>
  )
}
