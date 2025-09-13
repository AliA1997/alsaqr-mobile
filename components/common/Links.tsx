import React from 'react';
import { 
  TouchableOpacity, 
  View, 
  Text, 
  StyleSheet, 
  StyleProp, 
  ViewStyle,
  GestureResponderEvent
} from 'react-native';

export interface CommonLinkProps {
  animatedLink?: boolean;
  onPress: (event: GestureResponderEvent) => void;
  activeInd?: boolean;
  style?: StyleProp<ViewStyle>;
  classNames?: string;
  children: React.ReactNode;
}

export function CommonLink({ 
  animatedLink = false, 
  onPress, 
  activeInd = false, 
  style, 
  classNames,
  children 
}: CommonLinkProps) {
  
  const handlePress = (event: GestureResponderEvent) => {
    // If you need to stop propagation, you might need to handle it differently
    // since React Native doesn't have the same event bubbling as web
    onPress(event);
  };

  return (
    <TouchableOpacity
      className={classNames}
      onPress={handlePress}
      style={[
        styles.commonLink,
        animatedLink ? styles.animatedLink : styles.defaultLink,
        activeInd && styles.activeLink,
        style
      ]}
      activeOpacity={0.7} // This provides visual feedback on press
    >
      <View style={animatedLink ? styles.animatedContent : styles.defaultContent}>
        {children}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  commonLink: {
    flexDirection: 'row',
    alignItems: 'center',
    cursor: 'pointer', // Only relevant for web
  },
  
  // Animated Link Styles
  animatedLink: {
    maxWidth: '100%', // w-100
    paddingHorizontal: 16, // px-4
    paddingVertical: 12, // py-3
    // animate-pulse would need custom animation
  },
  
  // Default Link Styles
  defaultLink: {
    maxWidth: 'auto',
    justifyContent: 'center',
    borderRadius: 9999, // rounded-full
    paddingHorizontal: 16, // px-4
    paddingVertical: 12, // py-3
  },
  
  // Active Indicator
  activeLink: {
    backgroundColor: '#F3F4F6', // bg-gray-100
    // For dark mode: backgroundColor: '#374151' (dark:bg-gray-600)
  },
  
  // Content containers
  animatedContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8, // space-x-2 (approx 8px for space between items)
  },
  
  defaultContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8, // space-x-2
  },
});

// Optional: For web-specific hover effects
export function CommonLinkWithHover({ 
  animatedLink = false, 
  onPress, 
  activeInd = false, 
  style, 
  children 
}: CommonLinkProps) {
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={() => setIsHovered(true)}
      onPressOut={() => setIsHovered(false)}
      style={[
        styles.commonLink,
        animatedLink ? styles.animatedLink : styles.defaultLink,
        activeInd && styles.activeLink,
        isHovered && (animatedLink ? hoverStyles.animatedHover : hoverStyles.defaultHover),
        style
      ]}
      activeOpacity={0.7}
    >
      <View style={animatedLink ? styles.animatedContent : styles.defaultContent}>
        {children}
      </View>
    </TouchableOpacity>
  );
}

// Hover styles
const hoverStyles = StyleSheet.create({
  animatedHover: {
    backgroundColor: '#FEF3C7', // hover:bg-maydan-100 (approximation)
    // For dark mode: 
    // backgroundColor: '#000000',
    // opacity: 0.5,
  },
  defaultHover: {
    backgroundColor: '#F3F4F6', // hover:bg-gray-100
    // For dark mode: backgroundColor: '#374151' (dark:hover:bg-gray-600)
  },
});

// Optional: Animation component for animate-pulse
export function withPulseAnimation(WrappedComponent: React.ComponentType<any>) {
  return function AnimatedComponent(props: any) {
    const [pulse, setPulse] = React.useState(false);
    
    React.useEffect(() => {
      const interval = setInterval(() => {
        setPulse(prev => !prev);
      }, 1000); // Pulse every second
      
      return () => clearInterval(interval);
    }, []);
    
    return (
      <WrappedComponent 
        {...props} 
        style={[
          props.style,
          pulse && { opacity: 0.7 } // Simple pulse effect
        ]}
      />
    );
  };
}

// Usage with animation:
// const AnimatedCommonLink = withPulseAnimation(CommonLink);