// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  // Project-specific overrides
  {
    rules: {
      // Keep consistent with Nuxt + Vue style; relax noisy stylistic rules.
      'vue/multi-word-component-names': 'off',
    },
  },
)
