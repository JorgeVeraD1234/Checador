import { StyleSheet } from "react-native";

const COLORS = {
  error: '#ba1a1a',
  inverseOnSurface: '#eff1f3',
  primaryContainer: '#1e3a8a',
  primary: '#00236f',
  onPrimary: '#ffffff',
  secondary: '#006a61',
  secondaryContainer: '#86f2e4',
  onSecondaryContainer: '#006f66',
  outlineVariant: '#c5c5d3',
  outline: '#757682',
  surface: '#f7f9fb',
  surfaceContainerLow: '#f2f4f6',
  surfaceContainerLowest: '#ffffff',
  onSurface: '#191c1e',
  onSurfaceVariant: '#444651',
  primaryFixed: '#dce1ff',
};

export const LoginStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 32,
  },

  container: {
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
    justifyContent: 'center',
    alignContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
    flex: 1
  },

  // Ambient background
  ambientCircle: {
    position: 'absolute',
    borderRadius: 9999,
  },

  ambientCircleTop: {
    width: 320,
    height: 320,
    top: -120,
    right: -80,
    backgroundColor: 'rgba(220, 225, 255, 0.35)',
    opacity: 0.7,
  },

  ambientCircleBottom: {
    width: 380,
    height: 300,
    bottom: -100,
    left: -120,
    backgroundColor: 'rgba(134, 242, 228, 0.20)',
    opacity: 0.7,
  },

  // Header
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },

  logoContainer: {
    width: 96,
    height: 96,
    marginBottom: 24,
    padding: 8,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },

  logo: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },

  title: {
    fontFamily: 'Inter',
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700',
    letterSpacing: -0.64,
    color: COLORS.onSurface,
    marginBottom: 20
  },

  subtitle: {
    marginTop: 8,
    maxWidth: 280,
    textAlign: 'center',
    fontFamily: 'Inter',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
    color: COLORS.onSurfaceVariant,
  },

  // Form
  formCard: {
    position: 'relative',
    maxHeight: '90%',
    aspectRatio: 0.7,
    alignItems: 'center',
    alignContent: 'center',
    padding: 24,
    borderRadius: 24,
    backgroundColor: COLORS.surfaceContainerLowest,

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 8,
    flex:1
  },

  accentLine: {
    position: 'absolute',
    top: 0,
    left: '33.33%',
    width: '33.33%',
    height: 4,
    backgroundColor: COLORS.primary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    opacity: 0.2,
  },

  fieldContainer: {
    marginBottom: 16,
  },

  label: {
    marginBottom: 8,
    paddingLeft: 4,
    fontFamily: 'Inter',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.6,
    color: COLORS.onSurfaceVariant,
  },

  inputContainer: {
    position: 'relative',
    width: '100%',
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    margin: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },

  inputIcon: {
    position: 'absolute',
    left: 16,
    zIndex: 2,
    fontSize: 17,
    color: COLORS.outline,
  },

  input: {
    flex: 1,
    height: '100%',
    paddingLeft: 48,
    paddingRight: 16,
    fontFamily: 'Inter',
    fontSize: 16,
    lineHeight: 24,
    color: COLORS.onSurface,
    margin: 20
  },

  passwordInput: {
    paddingRight: 48,
  },

  visibilityButton: {
    position: 'absolute',
    right: 12,
    width: 36,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  visibilityIcon: {
    fontSize: 18,
    color: COLORS.outline,
  },

  // Buttons
  actions: {
    marginTop: 8,
  },

  loginButton: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    gap: 44,
    margin:8,

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },

  loginButtonText: {
    fontFamily: 'Inter',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },

  arrow: {
    marginLeft: 8,
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },

  // Divider
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.outlineVariant,
    opacity: 0.5,
  },

  dividerText: {
    marginHorizontal: 16,
    fontFamily: 'Inter',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.6,
    color: COLORS.outline,
  },

  // Facial recognition
  faceButton: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: COLORS.secondaryContainer,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },

  faceIcon: {
    marginRight: 12,
    fontSize: 20,
    color: COLORS.onSecondaryContainer,
  },

  faceButtonText: {
    fontFamily: 'Inter',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
    color: COLORS.onSecondaryContainer,
    textAlign: 'center',
  },

  // Footer
  footer: {
    marginTop: 32,
    alignItems: 'center',
    paddingBottom: 16,
  },

  forgotButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  forgotText: {
    fontFamily: 'Inter',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    color: COLORS.primary,
  },

  helpIcon: {
    width: 18,
    height: 18,
    marginLeft: 6,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
});