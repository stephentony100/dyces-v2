/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  turbopack: {
    rules: {
      '*.glsl': { type: 'raw' },
      '*.vert': { type: 'raw' },
      '*.frag': { type: 'raw' },
    },
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /\.(glsl|vert|frag)$/,
      use: 'raw-loader',
    })
    return config
  },
}
module.exports = nextConfig
