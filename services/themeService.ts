// Theme Service - Dynamic colors based on user role
// Provides role-based theme colors to differentiate admin vs user experience

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  gradient: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
}

export const ROLE_THEMES = {
  admin: {
    primary: 'purple-600',      // Purple theme for admins
    secondary: 'indigo-600',    
    accent: 'violet-500',
    gradient: 'from-purple-600 to-indigo-600',
    primaryHex: '#9333EA',
    secondaryHex: '#4F46E5',
    accentHex: '#8B5CF6'
  },
  user: {
    primary: 'indigo-600',      // Indigo theme for regular users
    secondary: 'blue-600',
    accent: 'cyan-500',
    gradient: 'from-indigo-600 to-blue-600',
    primaryHex: '#4F46E5',
    secondaryHex: '#2563EB',
    accentHex: '#06B6D4'
  },
  default: {
    primary: 'slate-600',       // Default theme when not logged in
    secondary: 'gray-600',
    accent: 'slate-500',
    gradient: 'from-slate-600 to-gray-600',
    primaryHex: '#475569',
    secondaryHex: '#4B5563',
    accentHex: '#64748B'
  }
} as const;

/**
 * Get theme colors based on user role
 */
export const getThemeColors = (userRole?: string | null): ThemeColors => {
  if (userRole === 'admin') {
    return ROLE_THEMES.admin;
  } else if (userRole === 'user') {
    return ROLE_THEMES.user;
  } else {
    return ROLE_THEMES.default;
  }
};

/**
 * Get dynamic CSS classes based on user role
 */
export const getThemeClasses = (userRole?: string | null) => {
  const colors = getThemeColors(userRole);
  
  return {
    // Background colors
    bgPrimary: `bg-${colors.primary}`,
    bgSecondary: `bg-${colors.secondary}`,
    bgAccent: `bg-${colors.accent}`,
    bgGradient: `bg-gradient-to-r ${colors.gradient}`,
    
    // Text colors
    textPrimary: `text-${colors.primary}`,
    textSecondary: `text-${colors.secondary}`,
    textAccent: `text-${colors.accent}`,
    
    // Border colors
    borderPrimary: `border-${colors.primary}`,
    borderSecondary: `border-${colors.secondary}`,
    borderAccent: `border-${colors.accent}`,
    
    // Ring colors (for focus states)
    ringPrimary: `ring-${colors.primary}`,
    ringSecondary: `ring-${colors.secondary}`,
    ringAccent: `ring-${colors.accent}`,
    
    // Hover states
    hoverBgPrimary: `hover:bg-${colors.primary.replace('600', '700')}`,
    hoverBgSecondary: `hover:bg-${colors.secondary.replace('600', '700')}`,
    hoverTextPrimary: `hover:text-${colors.primary}`,
    
    // Button styles
    btnPrimary: `bg-${colors.primary} hover:bg-${colors.primary.replace('600', '700')} text-white`,
    btnSecondary: `bg-${colors.secondary} hover:bg-${colors.secondary.replace('600', '700')} text-white`,
    btnOutline: `border-${colors.primary} text-${colors.primary} hover:bg-${colors.primary} hover:text-white`,
    
    // Badge/pill colors
    badgeAdmin: userRole === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700',
    
    // Focus states
    focusRing: `focus:ring-2 focus:ring-${colors.primary} focus:ring-offset-2`
  };
};

/**
 * Get user role from localStorage auth data
 */
export const getUserRole = (): string | null => {
  try {
    const authData = localStorage.getItem('posteds_auth');
    if (!authData) return null;
    
    const parsed = JSON.parse(authData);
    return parsed.role || null;
  } catch (error) {
    console.warn('Failed to parse auth data for role:', error);
    return null;
  }
};

/**
 * Get role-specific gradient for headers and hero sections (Tailwind classes)
 */
export const getRoleGradient = (userRole?: string | null): string => {
  if (userRole === 'admin') {
    return 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600';
  } else if (userRole === 'user') {
    return 'bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600';
  } else {
    return 'bg-gradient-to-r from-slate-600 via-gray-600 to-slate-700';
  }
};

/**
 * Get role-specific gradient for inline styles (CSS string)
 */
export const getRoleGradientStyle = (userRole?: string | null): string => {
  if (userRole === 'admin') {
    return 'linear-gradient(to right, #9333EA, #4F46E5, #8B5CF6)';
  } else if (userRole === 'user') {
    return 'linear-gradient(to right, #4F46E5, #2563EB, #06B6D4)';
  } else {
    return 'linear-gradient(to right, #475569, #4B5563, #64748B)';
  }
};

/**
 * Get role-specific icon background colors
 */
export const getRoleIconBg = (userRole?: string | null): string => {
  if (userRole === 'admin') {
    return 'bg-gradient-to-br from-purple-600 to-indigo-600';
  } else if (userRole === 'user') {
    return 'bg-gradient-to-br from-indigo-600 to-blue-600';
  } else {
    return 'bg-gradient-to-br from-slate-600 to-gray-600';
  }
};

/**
 * Get role name for display
 */
export const getRoleDisplayName = (userRole?: string | null): string => {
  if (userRole === 'admin') return 'Administrator';
  if (userRole === 'user') return 'User';
  return 'Guest';
};

/**
 * Get role-specific notification colors
 */
export const getRoleNotificationColors = (userRole?: string | null) => {
  if (userRole === 'admin') {
    return {
      success: 'bg-purple-50 border-purple-200 text-purple-800',
      info: 'bg-indigo-50 border-indigo-200 text-indigo-800',
      warning: 'bg-amber-50 border-amber-200 text-amber-800',
      error: 'bg-red-50 border-red-200 text-red-800'
    };
  } else if (userRole === 'user') {
    return {
      success: 'bg-blue-50 border-blue-200 text-blue-800',
      info: 'bg-cyan-50 border-cyan-200 text-cyan-800',
      warning: 'bg-amber-50 border-amber-200 text-amber-800',
      error: 'bg-red-50 border-red-200 text-red-800'
    };
  } else {
    return {
      success: 'bg-green-50 border-green-200 text-green-800',
      info: 'bg-gray-50 border-gray-200 text-gray-800',
      warning: 'bg-amber-50 border-amber-200 text-amber-800',
      error: 'bg-red-50 border-red-200 text-red-800'
    };
  }
};

export default {
  getThemeColors,
  getThemeClasses,
  getUserRole,
  getRoleGradient,
  getRoleGradientStyle,
  getRoleIconBg,
  getRoleDisplayName,
  getRoleNotificationColors,
  ROLE_THEMES
};