import React from 'react';
import { DrawerContentScrollView, DrawerItemList, DrawerItem } from '@react-navigation/drawer';

function AuthDrawerItems(props: any) {
  const { state, descriptors } = props;
  const loggedIn = false;

  return (
    <DrawerContentScrollView {...props}>
      <DrawerItemList {...props} /> 
      {/* Conditionally render additional items */}
      {loggedIn ? (
        <DrawerItem
          label="Logout"
          onPress={() => {
            // Handle logout logic
            props.navigation.navigate('Login'); // Navigate to login screen after logout
          }}
        />
      ) : (
        <>
          <DrawerItem
            label="Login"
            onPress={() => props.navigation.navigate('Login')}
          />
          <DrawerItem
            label="Register"
            onPress={() => props.navigation.navigate('Register')}
          />
        </>
      )}
    </DrawerContentScrollView>
  );
}

export default AuthDrawerItems;