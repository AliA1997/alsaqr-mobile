import React, { useEffect, useMemo } from 'react';
import { View, Modal, Text, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { Formik } from 'formik';
import { observer } from 'mobx-react-lite';
import { Select } from "@components/common/Select";
import PostComponent from '@components/posts/Post';
import UserItemComponent from '@components/users/UserItem';
import { FilterKeys, useStore } from '@stores/index';
import { ListRecord, PostToDisplay, UserItemToDisplay } from 'typings';

interface SaveToListModalProps {
    relatedEntityType: "post" | "user" | "community" | "list";
    info: PostToDisplay | UserItemToDisplay;
    onClose: () => void;
    listInfo?: ListRecord;
}

export const SaveToListModal = observer(({
    relatedEntityType,
    info,
    onClose,
    listInfo
}: SaveToListModalProps) => {
    const { authStore, listFeedStore, modalStore } = useStore();
    const { currentSessionUser } = authStore;
    const {
        loadLists,
        lists,
        savePostToList,
        saveUserToList,
        loadingUpsert
    } = listFeedStore;
    const { closeModal } = modalStore;

    async function loadListData() {
        await loadLists(currentSessionUser?.id!);
    }

    async function saveItemToList(listId: string) {
        if (relatedEntityType === "post") {
            const castedRecord = info as PostToDisplay;
            await savePostToList(castedRecord.post.id, currentSessionUser?.id!, listId);
        }
        if (relatedEntityType === "user") {
            const castedRecord = info as UserItemToDisplay;
            await saveUserToList(castedRecord.user.id, currentSessionUser?.id!, listId);
        }
    }

    useEffect(() => {
        if (currentSessionUser) {
            loadListData();
        }
    }, [currentSessionUser]);

    const listOptions = useMemo(() => lists.map(list => ({
        value: list.list.id,
        label: list.list.name
    })), [lists]);

    return (
        <Modal
            visible={true}
            transparent={true}
            animationType="slide"
            onRequestClose={closeModal}
        >
            <ScrollView style={{ padding: 16 }}>
                <View style={{ padding: 4 }}>
                    {(() => {
                        if (relatedEntityType === 'post') {
                            return (
                                <>
                                    <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                                        Post to Save:
                                    </Text>
                                    <PostComponent
                                        postToDisplay={info as PostToDisplay}
                                        onlyDisplay={true}
                                    />
                                </>
                            );
                        } else if (relatedEntityType === "user") {
                            return (
                                <>
                                    <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                                        User to Save:
                                    </Text>
                                    <UserItemComponent
                                        filterKey={FilterKeys.Lists}
                                        userItemToDisplay={info as UserItemToDisplay}
                                        usersAlreadyFollowedOrAddedIds={[]}
                                        canAddOrFollow={false}
                                        onModal={true}
                                    />
                                </>
                            );
                        }
                    })()}
                </View>

                <View style={{ padding: 20 }}>
                    <Formik
                        initialValues={{ listToSaveTo: undefined }}
                        validate={values => {
                            const errors: any = {};
                            return errors;
                        }}
                        onSubmit={async (values, { setSubmitting }) => {
                            await saveItemToList(values.listToSaveTo!);
                            setSubmitting(false);
                            closeModal();
                        }}
                    >
                        {({
                            values,
                            errors,
                            handleSubmit,
                        }) => (
                            <View style={{ flex: 1 }}>
                                <Select
                                    name="listToSaveTo"
                                    label="List to Save To:"
                                    placeholder="Select a List to Save to"
                                    value={values.listToSaveTo}
                                    options={listOptions}
                                    style={{ marginBottom: 16, height: 40 }}
                                />
                                <TouchableOpacity
                                    disabled={loadingUpsert}
                                    onPress={() => handleSubmit()}
                                    style={{
                                        borderRadius: 25,
                                        backgroundColor: loadingUpsert ? '#ccc' : '#maydan', // Replace with your color
                                        paddingHorizontal: 20,
                                        paddingVertical: 10,
                                        opacity: loadingUpsert ? 0.4 : 1,
                                    }}
                                >
                                    {loadingUpsert ? (
                                        <ActivityIndicator color="#fff" />
                                    ) : (
                                        <Text style={{ 
                                            color: 'white', 
                                            fontWeight: 'bold', 
                                            textAlign: 'center' 
                                        }}>
                                            Save to List
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        )}
                    </Formik>
                </View>
            </ScrollView>
        </Modal>
    );
});