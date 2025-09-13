import { StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View, Image } from "react-native";
import { DiscordButton, FacebookButton, GoogleButton } from "~/components/common/Buttons";
import { PageTitle } from "~/components/common/Titles";

export default function Login() {

    return (
        <View style={styles.loginContainer}>
            <PageTitle>Login</PageTitle>
            <TouchableWithoutFeedback>
                <View>
                    <GoogleButton styles={styles} />
                    <FacebookButton styles={styles} />
                    <DiscordButton styles={styles} />
                </View>
            </TouchableWithoutFeedback>
        </View>
    );
}

const styles = StyleSheet.create({
    loginContainer: {
        paddingHorizontal: 12,
        paddingTop: 20,
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center'
    },
    registerModalContainer: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 24,
        width: '90%',
        maxWidth: 500,
        maxHeight: '80%',
    },
    scrollContent: {
        flexGrow: 1,
    },
    loginTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 20,
    },
    reviewTitle: {
        fontSize: 20,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 16,
        padding: 16,
    },
    socialButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 12,
        marginBottom: 12,
        backgroundColor: '#f9fafb',
    },
    socialIcon: {
        width: 24,
        height: 24,
        marginRight: 12,
    },
    socialButtonText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#374151',
    },
    formContainer: {
        flex: 1,
    },
    navigationButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 20,
        gap: 12,
    },
    backButton: {
        backgroundColor: '#e5e7eb',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 25,
    },
    backButtonText: {
        color: '#374151',
        fontWeight: 'bold',
        fontSize: 16,
    },
    nextButton: {
        backgroundColor: '#00ADED', // maydan color
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 25,
        flex: 1,
        alignItems: 'center',
    },
    disabledButton: {
        opacity: 0.4,
    },
    nextButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
