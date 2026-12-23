import { defineSemanticTokens } from "@chakra-ui/react"

// Soft, tight elevation. Surfaces are separated by borders first; shadows only
// lift things that actually float (menus, dialogs, dragged cards).
export const shadows = defineSemanticTokens.shadows({
  xs: {
    value: {
      _light: "0 1px 2px rgba(13, 24, 69, 0.06)",
      _dark: "0 1px 2px rgba(0, 0, 0, 0.4)",
    },
  },
  sm: {
    value: {
      _light: "0 1px 3px rgba(13, 24, 69, 0.08), 0 1px 2px rgba(13, 24, 69, 0.04)",
      _dark: "0 1px 3px rgba(0, 0, 0, 0.5)",
    },
  },
  md: {
    value: {
      _light: "0 4px 12px rgba(13, 24, 69, 0.08), 0 1px 3px rgba(13, 24, 69, 0.05)",
      _dark: "0 4px 12px rgba(0, 0, 0, 0.5)",
    },
  },
  lg: {
    value: {
      _light: "0 10px 28px rgba(13, 24, 69, 0.10), 0 2px 6px rgba(13, 24, 69, 0.05)",
      _dark: "0 10px 28px rgba(0, 0, 0, 0.55)",
    },
  },
  xl: {
    value: {
      _light: "0 18px 44px rgba(13, 24, 69, 0.13), 0 4px 10px rgba(13, 24, 69, 0.05)",
      _dark: "0 18px 44px rgba(0, 0, 0, 0.6)",
    },
  },
  "2xl": {
    value: {
      _light: "0 28px 64px rgba(13, 24, 69, 0.18)",
      _dark: "0 28px 64px rgba(0, 0, 0, 0.7)",
    },
  },
  inner: {
    value: {
      _light: "inset 0 1px 3px rgba(13, 24, 69, 0.08)",
      _dark: "inset 0 1px 3px rgba(0, 0, 0, 0.5)",
    },
  },
  inset: {
    value: {
      _light: "inset 0 0 0 1px rgba(13, 24, 69, 0.08)",
      _dark: "inset 0 0 0 1px rgba(255, 255, 255, 0.06)",
    },
  },
})
