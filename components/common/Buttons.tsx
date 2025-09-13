import React from 'react';
import {
    TouchableOpacity,
    Text,
    View,
    StyleSheet,
    StyleProp,
    ViewStyle,
    TextStyle,
    GestureResponderEvent
} from 'react-native';
import { Pressable } from 'react-native-gesture-handler';
import Svg, { Ellipse, G, Path } from 'react-native-svg';
import { performDiscordOAuth, performFacebookOAuth, performGoogleOAuth } from '~/utils/auth';

type CommonButtonProps = {
    disabled?: boolean;
    onPress: (event: GestureResponderEvent) => void;
    children: React.ReactNode;
};

type InfoButtonProps = {
    style?: StyleProp<ViewStyle>;
    textStyle?: StyleProp<TextStyle>;
} & CommonButtonProps;

export function InfoButton({
    style,
    textStyle,
    disabled,
    onPress,
    children
}: InfoButtonProps) {
    return (
        <TouchableOpacity
            disabled={disabled}
            onPress={onPress}
            style={[
                styles.infoButton,
                disabled && styles.disabledOpacity,
                style
            ]}
        >
            <Text style={[styles.infoButtonText, textStyle]}>
                {children}
            </Text>
        </TouchableOpacity>
    );
}

export function AbsoluteSuccessButton({
    children,
    disabled,
    onPress
}: CommonButtonProps) {
    return (
        <TouchableOpacity
            disabled={disabled}
            onPress={onPress}
            style={[
                styles.successButton,
                disabled && styles.disabledOpacity,
            ]}
        >
            <Text style={styles.absoluteButtonText}>
                {children}
            </Text>
        </TouchableOpacity>
    );
}

export function AbsoluteDangerButton({
    children,
    disabled,
    onPress
}: CommonButtonProps) {
    return (
        <TouchableOpacity
            disabled={disabled}
            onPress={onPress}
            style={[
                styles.dangerButton,
                disabled && styles.disabledOpacity,
            ]}
        >
            <Text style={styles.absoluteButtonText}>
                {children}
            </Text>
        </TouchableOpacity>
    );
}

export const GoogleButton = ({ styles }: any) => {
    const handleGoogleSignIn = async () => {
        const a = await performGoogleOAuth();
        alert("JSON.stringify(success): " + JSON.stringify(a))
    };
    return (
        <Pressable
            style={styles.socialButton}
            onPress={handleGoogleSignIn}
        >
            <Svg style={styles.socialIcon} viewBox="0 0 40 40" width="24" height="24">
                <Path fill="#8bb7f0" d="M28.229,29.396c1.528-1.345,2.711-3.051,3.438-4.968c0.187-0.491,0.321-0.905,0.423-1.303 l0.16-0.625H20.5v-6h17.662c0.225,1.167,0.338,2.343,0.338,3.5c0,5.005-2.069,9.834-5.692,13.32L28.229,29.396z" />
                <Path fill="#4e7ab5" d="M37.744,17C37.914,18.002,38,19.008,38,20c0,4.719-1.891,9.277-5.216,12.641l-3.802-3.259 c1.385-1.333,2.465-2.964,3.153-4.777c0.192-0.506,0.332-0.937,0.44-1.355L32.897,22h-1.291H21v-5H37.744 M38.57,16H20v7h11.607 c-0.11,0.428-0.252,0.842-0.406,1.25c-0.772,2.034-2.073,3.808-3.744,5.141l5.367,4.6C36.611,30.518,39,25.544,39,20 C39,18.627,38.847,17.291,38.57,16L38.57,16z" />
                <Path fill="#8bb7f0" d="M32.828,22c-0.501,3.231-2.175,6.075-4.594,8.058l3.825,3.278c3.175-2.873,5.329-6.852,5.828-11.336 H32.828z" />
                <Path fill="#bae0bd" d="M20,38.5c-6.903,0-13.128-3.773-16.349-9.877l4.957-3.499C10.625,29.626,15.031,32.5,20,32.5 c2.713,0,5.277-0.851,7.439-2.465l4.624,3.963C28.695,36.906,24.434,38.5,20,38.5z" />
                <Path fill="#5e9c76" d="M8.411,25.875C10.612,30.242,15.035,33,20,33c2.688,0,5.234-0.803,7.413-2.329l3.876,3.322 C28.086,36.585,24.12,38,20,38c-6.57,0-12.509-3.513-15.697-9.225L8.411,25.875 M8.828,24.357l-5.82,4.108 C6.123,34.704,12.552,39,20,39c4.949,0,9.442-1.908,12.823-5.009l-5.367-4.6C25.411,31.023,22.822,32,20,32 C14.911,32,10.573,28.827,8.828,24.357L8.828,24.357z" />
                <Path fill="#bae0bd" d="M28.234,30.058C25.992,31.896,23.125,33,20,33c-5.407,0-10.041-3.303-12-8l-4.13,2.95 C6.807,33.899,12.917,38,20,38c4.645,0,8.866-1.775,12.059-4.664L28.234,30.058z" />
                <Path fill="#f78f8f" d="M3.891,10.907C7.177,5.094,13.31,1.5,20,1.5c4.493,0,8.8,1.632,12.186,4.607l-4.212,4.212 C25.757,8.498,22.944,7.5,20,7.5c-4.84,0-9.196,2.763-11.271,7.093L3.891,10.907z" />
                <Path fill="#c74343" d="M20,2c4.193,0,8.22,1.462,11.449,4.136l-3.515,3.515C25.688,7.935,22.905,7,20,7 c-4.828,0-9.192,2.643-11.445,6.832l-4.01-3.055C7.791,5.342,13.637,2,20,2 M20,1C12.746,1,6.446,5.068,3.245,11.044l5.682,4.329 C10.738,11.043,15.013,8,20,8c3.059,0,5.881,1.116,8,3l4.911-4.911C29.52,2.94,24.992,1,20,1L20,1z" /><G><Path fill="#f78f8f" d="M20,7V2C13.07,2,7.064,5.922,4.056,11.662l4.056,3.09C10.13,10.189,14.689,7,20,7z" /></G><G>
                    <Path fill="#ffeea3" d="M3.235,27.789C2.083,25.324,1.5,22.707,1.5,20c0-2.838,0.661-5.66,1.917-8.197l4.905,3.737 C7.776,16.965,7.5,18.463,7.5,20c0,1.435,0.249,2.851,0.74,4.214L3.235,27.789z" />
                    <Path fill="#ba9b48" d="M3.604,12.574l4.121,3.14C7.244,17.09,7,18.528,7,20c0,1.367,0.217,2.717,0.646,4.024l-4.204,3.003 C2.484,24.791,2,22.432,2,20C2,17.441,2.552,14.897,3.604,12.574 M3.245,11.044C1.815,13.713,1,16.76,1,20 c0,3.075,0.747,5.97,2.044,8.54l5.799-4.142C8.305,23.035,8,21.554,8,20c0-1.64,0.331-3.203,0.927-4.627L3.245,11.044L3.245,11.044 z" /></G>
                <Path fill="#ffeea3" d="M7,20c0-1.869,0.402-3.642,1.112-5.248l-4.056-3.09C2.749,14.156,2,16.989,2,20 c0,2.858,0.684,5.55,1.869,7.951L8,25C7.357,23.461,7,21.772,7,20z" />
            </Svg>
            <Text style={styles.socialButtonText}>Continue with Google</Text>
        </Pressable>
    );
}

export const FacebookButton = ({ styles }: any) => {
    
    const handleFacebookSignIn = async () => {
        const a = await performFacebookOAuth();
        alert("JSON.stringify(success): " + JSON.stringify(a))
    };
    return (
        <Pressable
            style={styles.socialButton}
            onPress={handleFacebookSignIn}
        >
            <Svg
                viewBox="0 0 30 30"
                width="24" height="24"
                style={styles.socialIcon}
            >
                <Path
                    fill="#8bb7f0"
                    d="M15 1A14 14 0 1 0 15 29A14 14 0 1 0 15 1Z"
                />
                <Path
                    fill="#fff"
                    d="M28.921 16.479c.002-.02.006-.039.008-.059C28.926 16.439 28.922 16.459 28.921 16.479zM1.071 16.415c.003.027.008.053.011.08C1.079 16.468 1.074 16.441 1.071 16.415zM16.996 18.71h3.623l.569-3.68h-4.192v-2.012c0-1.529.5-2.885 1.93-2.885h2.298V6.922c-.404-.054-1.257-.174-2.871-.174-3.37 0-5.345 1.78-5.345 5.834v2.449H9.544v3.68h3.464v9.92c.684.103 1.379.173 2.093.173.644 0 1.274-.059 1.895-.143V18.71z"
                />
                <G>
                    <Path
                        fill="#4e7ab5"
                        d="M15,2c7.168,0,13,5.832,13,13s-5.832,13-13,13S2,22.168,2,15S7.832,2,15,2 M15,1 C7.268,1,1,7.268,1,15s6.268,14,14,14s14-6.268,14-14S22.732,1,15,1L15,1z"
                    />
                </G>
            </Svg>
            <Text style={styles.socialButtonText}>Continue with Facebook</Text>
        </Pressable>
    );
}

export const DiscordButton = ({ styles }: any) => {
    const handleDiscordSignIn = async () => {
        const a = await performDiscordOAuth();
        alert("JSON.stringify(success): " + JSON.stringify(a))
    };

    return (
        <Pressable
            style={styles.socialButton}
            onPress={handleDiscordSignIn}
        >
            <Svg
                viewBox="0 0 40 40"
                width="24" height="24"
                style={styles.socialIcon}
            >
                <Path
                    fill="#dcd5f2"
                    d="M13.89,29.87L11.5,33.5c-1.65-0.05-7.81-1.2-10-5c0-8.09,3.27-17.58,4.84-19.01C9.58,6.92,14.5,6.5,14.5,6.5s0.62,1.33,1.06,2.39C17.5,8.56,19.14,8.5,20,8.5s2.5,0.06,4.44,0.39C24.88,7.83,25.5,6.5,25.5,6.5s4.92,0.42,8.16,2.99c1.57,1.43,4.84,10.79,4.84,18.89c-2.19,3.79-8.35,5.07-10,5.12l-2.39-3.63c-1.69,0.37-3.72,0.63-6.11,0.63S15.58,30.24,13.89,29.87z"
                />
                <Ellipse cx="14.5" cy="21" fill="#fff" rx="3" ry="3.5" />
                <Ellipse cx="25.5" cy="21" fill="#fff" rx="3" ry="3.5" />
                <Path
                    fill="#8b75a1"
                    d="M28.228,34.009l-2.402-3.87l0.85-0.527l2.093,3.372c2.013-0.168,7.254-1.487,9.232-4.745c-0.037-8.045-3.328-17.146-4.677-18.377c-2.577-2.044-6.381-2.675-7.527-2.825c-0.177,0.375-0.479,1.037-0.74,1.729L24.12,8.412c0.416-1.1,0.912-2.094,0.933-2.136l0.152-0.304l0.338,0.029c0.207,0.018,5.113,0.467,8.428,3.099C35.666,10.646,39,20.039,39,28.375v0.134l-0.066,0.116c-2.259,3.921-8.427,5.313-10.418,5.375L28.228,34.009z"
                />
                <Path
                    fill="#8b75a1"
                    d="M14.5,25c-1.93,0-3.5-1.794-3.5-4s1.57-4,3.5-4s3.5,1.794,3.5,4S16.43,25,14.5,25z M14.5,18c-1.379,0-2.5,1.346-2.5,3s1.121,3,2.5,3s2.5-1.346,2.5-3S15.879,18,14.5,18z"
                />
                <Path
                    fill="#8b75a1"
                    d="M25.5,25c-1.93,0-3.5-1.794-3.5-4s1.57-4,3.5-4s3.5,1.794,3.5,4S27.43,25,25.5,25z M25.5,18c-1.379,0-2.5,1.346-2.5,3s1.121,3,2.5,3s2.5-1.346,2.5-3S26.879,18,25.5,18z"
                />
                <Path
                    fill="#8b75a1"
                    d="M11.768,34.009L11.484,34C9.99,33.953,3.44,32.87,1.066,28.75L1,28.634V28.5c0-8.105,3.313-17.834,5.004-19.376c3.34-2.655,8.246-3.104,8.453-3.122l0.338-0.029l0.152,0.304c0.021,0.042,0.517,1.036,0.933,2.136l-0.936,0.354c-0.262-0.692-0.563-1.354-0.74-1.728C13.057,7.187,9.25,7.821,6.651,9.884C5.329,11.093,2.037,20.247,2,28.364c1.955,3.214,7.162,4.462,9.237,4.621l2.092-3.255l0.842,0.541L11.768,34.009z"
                />
                <Path
                    fill="#8b75a1"
                    d="M20,31c-8.343,0-12.498-3.081-12.671-3.211l0.604-0.797C7.974,27.021,12.022,30,20,30s12.026-2.979,12.066-3.009l0.604,0.797C32.498,27.919,28.343,31,20,31z"
                />
                <Path
                    fill="#8b75a1"
                    d="M30.902,11.519C26.518,9.122,21.051,9,20,9s-6.518,0.122-10.902,2.519l-0.48-0.877C13.216,8.127,18.906,8,20,8s6.784,0.127,11.383,2.642L30.902,11.519z"
                />
            </Svg>
            <Text style={styles.socialButtonText}>Continue with Discord</Text>
        </Pressable>

    );
}


const styles = StyleSheet.create({
    // Common styles
    disabledOpacity: {
        opacity: 0.4,
    },

    // InfoButton styles
    infoButton: {
        minWidth: 64,    // min-w-[4rem] = 64px
        maxWidth: 192,   // max-w-[12rem] = 192px
        maxHeight: 48,   // max-h-[3rem] = 48px
        borderWidth: 0,  // border-none
        paddingHorizontal: 12, // px-3 = 12px
        paddingVertical: 4,    // py-1 = 4px
        flexDirection: 'row',  // flex
        alignItems: 'center',
        justifyContent: 'center',
    },
    infoButtonText: {
        fontWeight: 'bold',    // font-bold
        fontSize: 12,          // text-xs
        color: '#111827',      // text-gray-900
        // Dark mode would need theme context
    },

    // Success button styles
    successButton: {
        minWidth: 64,
        maxWidth: 192,
        maxHeight: 48,
        borderWidth: 0,
        paddingHorizontal: 12,
        paddingVertical: 4,
        backgroundColor: '#4ADE80', // bg-green-400
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },

    // Danger button styles
    dangerButton: {
        minWidth: 64,
        maxWidth: 192,
        maxHeight: 48,
        borderWidth: 0,
        paddingHorizontal: 12,
        paddingVertical: 4,
        backgroundColor: '#F87171', // bg-red-400
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },

    // Absolute buttons text
    absoluteButtonText: {
        fontWeight: 'bold',
        fontSize: 12,
        color: '#111827', // text-gray-900
        // Dark mode: color: '#FFFFFF' for dark:text-white
    },
});

// Optional: For hover effects (web only or with custom implementation)
export function InfoButtonWithHover({
    style,
    textStyle,
    disabled,
    onPress,
    children
}: InfoButtonProps) {
    const [isHovered, setIsHovered] = React.useState(false);

    return (
        <TouchableOpacity
            disabled={disabled}
            onPress={onPress}
            onPressIn={() => setIsHovered(true)}
            onPressOut={() => setIsHovered(false)}
            style={[
                styles.infoButton,
                isHovered && hoverStyles.infoButtonHover,
                disabled && styles.disabledOpacity,
                style
            ]}
        >
            <Text style={[styles.infoButtonText, textStyle]}>
                {children}
            </Text>
        </TouchableOpacity>
    );
}

// Optional hover styles
const hoverStyles = StyleSheet.create({
    infoButtonHover: {
        opacity: 0.6, // hover:opacity-60
    },
    successButtonHover: {
        opacity: 0.9, // hover:opacity-90
    },
    dangerButtonHover: {
        opacity: 0.9, // hover:opacity-90
    },
});
