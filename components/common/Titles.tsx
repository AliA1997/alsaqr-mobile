import React from 'react';
import { Text, View, StyleSheet, StyleProp, TextStyle, ViewStyle } from 'react-native';

// Types
interface PageTitleProps {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}

interface NoRecordsTitleProps {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}

interface TagOrLabelProps {
  children: React.ReactNode;
  color?: 'primary' | 'gold' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'neutral'
    | "postGradient" | "userGradient" | "communityGradient" | "commentGradient"
    | "communityDiscussionGradient" | "communityDiscussionMessageGradient" | "defaultSavedItemGradient";
  size?: 'sm' | 'md' | 'lg';
  rounded?: boolean;
  outlined?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function PageTitle({ children, style }: PageTitleProps) {
  return (
    <Text style={[styles.pageTitle, style]}>
      {children}
    </Text>
  );
}

export function NoRecordsTitle({ children, style }: NoRecordsTitleProps) {
  return (
    <Text style={[styles.noRecordsTitle, style]}>
      {children}
    </Text>
  );
}

export function TagOrLabel({
  children,
  color = 'primary',
  size = 'md',
  rounded = false,
  outlined = false,
  style,
}: TagOrLabelProps) {
  // Get color styles
  const colorStyle = getColorStyle(color, outlined);
  
  // Get size styles
  const sizeStyle = getSizeStyle(size);
  
  // Get border radius
  const borderRadius = rounded ? styles.roundedFull : styles.roundedMd;

  return (
    <View style={[
      styles.tagBase,
      sizeStyle,
      borderRadius,
      colorStyle.container,
      style
    ]}>
      <Text style={[styles.tagText, colorStyle.text]}>
        {children}
      </Text>
    </View>
  );
}

// Helper functions for styles
const getColorStyle = (color: TagOrLabelProps['color'], outlined: boolean) => {
  const colorMap = {
    primary: {
      bg: '#DBEAFE', // bg-blue-100
      text: '#yourMaydanColor', // text-maydan (replace with actual color)
      border: '#93C5FD', // border-blue-300
    },
    gold: {
      bg: '#FBBF24', // bg-yellow-400
      text: '#713F12', // text-yellow-900
      border: '#F59E0B', // border-yellow-500
    },
    secondary: {
      bg: '#E9D5FF', // bg-purple-100
      text: '#6B21A8', // text-purple-800
      border: '#D8B4FE', // border-purple-300
    },
    success: {
      bg: '#D1FAE5', // bg-green-100
      text: '#065F46', // text-green-800
      border: '#6EE7B7', // border-green-300
    },
    danger: {
      bg: '#FEE2E2', // bg-red-100
      text: '#991B1B', // text-red-800
      border: '#FCA5A5', // border-red-300
    },
    warning: {
      bg: '#FEF3C7', // bg-yellow-100
      text: '#92400E', // text-yellow-800
      border: '#FCD34D', // border-yellow-300
    },
    info: {
      bg: '#CFFAFE', // bg-cyan-100
      text: '#155E75', // text-cyan-800
      border: '#67E8F9', // border-cyan-300
    },
    neutral: {
      bg: '#F3F4F6', // bg-gray-100
      text: '#374151', // text-gray-800
      border: '#D1D5DB', // border-gray-300
    },
    postGradient: {
      bg: ['#E0E7FF', '#EDE9FE', '#FCE7F3'], // gradient colors
      text: '#3730A3', // text-indigo-800
      border: '#D8B4FE', // border-purple-300
    },
    userGradient: {
      bg: ['#CFFAFE', '#EFF6FF', '#EDE9FE'], // gradient colors
      text: '#1E40AF', // text-blue-800
      border: '#93C5FD', // border-blue-300
    },
    commentGradient: {
      bg: ['#FEE2E2', '#EDE9FE', '#FCE7F3'], // gradient colors
      text: '#6B21A8', // text-purple-800
      border: '#FDA4AF', // border-rose-300
    },
    communityGradient: {
      bg: ['#D1FAE5', '#CCFBF1', '#A5F3FC'], // gradient colors
      text: '#115E59', // text-teal-800
      border: '#5EEAD4', // border-teal-300
    },
    communityDiscussionGradient: {
      bg: ['#FEF3C7', '#FFEDD5'], // gradient colors
      text: '#92400E', // text-amber-800
      border: '#FCD34D', // border-amber-300
    },
    communityDiscussionMessageGradient: {
      bg: ['#D9F99D', '#FFFFFF'], // gradient colors
      text: '#3F6212', // text-lime-800
      border: '#84CC16', // border-lime-300
    },
    defaultSavedItemGradient: {
      bg: ['#FBCFE8', '#FECDD3'], // gradient colors
      text: '#86198F', // text-fuchsia-800
      border: '#F0ABFC', // border-fuchsia-300
    }
  };

  const colors = colorMap[color!] || colorMap.primary;

  if (outlined) {
    return {
      container: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: colors.border,
      },
      text: {
        color: colors.text,
      }
    };
  }

  // Handle gradient backgrounds (simplified - React Native doesn't support CSS gradients easily)
  if (Array.isArray(colors.bg)) {
    return {
      container: {
        backgroundColor: colors.bg[0], // Use first color as fallback
        borderWidth: 1,
        borderColor: 'transparent',
      },
      text: {
        color: colors.text,
      }
    };
  }

  return {
    container: {
      backgroundColor: colors.bg,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    text: {
      color: colors.text,
    }
  };
};

const getSizeStyle = (size: TagOrLabelProps['size']) => {
  const sizeMap = {
    sm: {
      paddingHorizontal: 8,   // px-2 = 8px
      paddingVertical: 2,     // py-0.5 = 2px
    },
    md: {
      paddingHorizontal: 10,  // px-2.5 = 10px
      paddingVertical: 4,     // py-1 = 4px
    },
    lg: {
      paddingHorizontal: 12,  // px-3 = 12px
      paddingVertical: 6,     // py-1.5 = 6px
    },
  };

  return sizeMap[size!] || sizeMap.md;
};

const styles = StyleSheet.create({
  pageTitle: {
    paddingTop: 20,
    paddingBottom: 0,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10
  },
  noRecordsTitle: {
    paddingTop: 20,
  },
  tagBase: {
    flexDirection: 'row',
    alignItems: 'center',
    fontWeight: '500',
    overflow: 'hidden',
  },
  tagText: {
    fontWeight: '500', 
    textAlign: 'center',
  },
  roundedFull: {
    borderRadius: 9999,
  },
  roundedMd: {
    borderRadius: 6,
  },
});

// Optional: For actual gradient backgrounds, you might want to use a library like react-native-linear-gradient
// Install: npm install react-native-linear-gradient
/*
import LinearGradient from 'react-native-linear-gradient';

// Then modify the TagOrLabel component to use LinearGradient for gradient colors
const GradientTag = ({ colors, children, style }) => (
  <LinearGradient 
    colors={colors} 
    style={style}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 0 }}
  >
    {children}
  </LinearGradient>
);
*/