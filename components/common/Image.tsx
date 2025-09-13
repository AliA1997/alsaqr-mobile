import { FALLBACK_IMAGE_URL, FALLBACK_NEWS_IMAGE_URL } from '@utils/constants';
import { useState } from 'react';
import { GestureResponderEvent, Image, TouchableOpacity, ImageStyle } from 'react-native';

type CommonImageProps = {
    src: string;
    alt: string;
    classNames?: string;
    onClick?: (event: GestureResponderEvent) => void;
}

export function FallbackImage({
    src,
    alt,
    onClick
}: CommonImageProps) {
    return (
        <TouchableOpacity onPress={onClick}>
            <Image
                style={{
                    height: 40,
                    width: 40,
                    borderRadius: 20,
                }}
                source={{
                    uri: src,
                }}
                accessibilityLabel={alt}
                accessible={true}
            />
        </TouchableOpacity>
    );
}

export function OptimizedImage({
    src,
    alt,
    onClick,
    classNames,
    loadedHeight,
    loadedWidth
}: CommonImageProps & { loadedHeight?: number, loadedWidth?: number }) {
    const [imageUrl, setImageUrl] = useState<string>(src)

    return (
        <TouchableOpacity onPress={onClick}>
            <Image
                style={{
                    height: loadedHeight ? loadedHeight : 50,
                    width: loadedWidth ? loadedWidth : 50,
                    borderRadius: 20,
                }}
                source={{
                    uri: imageUrl,
                }}
                accessibilityLabel={alt}
                accessible={true}
                onError={() => {
                    if (imageUrl != FALLBACK_IMAGE_URL)
                        setImageUrl(FALLBACK_IMAGE_URL);
                }}
            />
        </TouchableOpacity>
    );
}

export function OptimizedNewsImage({
    src,
    alt,
    onClick,
    classNames
}: CommonImageProps) {
    const [imageUrl, setImageUrl] = useState<string>(src)

    return (
        <TouchableOpacity onPress={onClick}>
            <Image
                style={{
                    height: 600,
                    width: 600,
                    borderRadius: 20,
                }}
                source={{
                    uri: imageUrl,
                }}
                accessibilityLabel={alt}
                accessible={true}
                onError={() => {
                    if (imageUrl != FALLBACK_NEWS_IMAGE_URL)
                        setImageUrl(FALLBACK_NEWS_IMAGE_URL);
                }}
            />
        </TouchableOpacity>
    );
}