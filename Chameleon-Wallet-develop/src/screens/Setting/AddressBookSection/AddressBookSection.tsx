/* eslint-disable react-native/no-unused-styles */
import { AddressBookFillIcon } from '@components/Icons/icon.addressBook';
import { navigateToAddressBook, navigateToAddressBookForm } from '@src/router/NavigationServices';
import { useSelector } from '@src/store/getStore';
import { actionSelectedReceiver } from '@src/store/receivers/functions';
import { isKeychainAddressSelector } from '@src/store/receivers/selectors';
import React, { useCallback } from 'react';
import { SectionItem } from '../Section';

const AddressBookSection = () => {
  const keychainAddress = useSelector(isKeychainAddressSelector);

  const onSelectedItem = useCallback(async (data: any) => {
    const { keySave, address, name } = data;
    const receiver = { address, name };
    const isKeychain = keychainAddress(receiver);
    if (isKeychain) {
      return;
    }
    await actionSelectedReceiver({ keySave, address })
    navigateToAddressBookForm({
      info: {
        ...data,
        toAddress: address,
      },
      keySave,
      action: 'update',
      headerTitle: 'Edit',
    });
  }, [keychainAddress]);

  const handleNavigateAddressBook = useCallback(() =>
    navigateToAddressBook({
      onSelectedItem,
      disabledSwipe: false,
    }), [onSelectedItem]);

  return (
    <SectionItem
      data={{
        title: 'Address Book',
        desc: 'Manage your saved addresses',
        handlePress: handleNavigateAddressBook,
        icon: <AddressBookFillIcon />
      }}
    />
  );
};

export default React.memo(AddressBookSection);
  