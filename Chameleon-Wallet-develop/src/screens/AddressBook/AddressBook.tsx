import { useFocusEffect } from '@react-navigation/native';
import { useSearchBox } from '@src/components/Header';
import { ScreenContainer } from '@src/components/ScreenContainer';
import DropdownMenu from '@src/components/core/DropdownMenu';
import { View } from '@src/components/core/View';
import { CONSTANT_COMMONS, CONSTANT_KEYS } from '@src/constants';
import { useNavigationParam } from '@src/hooks';
import AccountService from '@src/services/wallet/accountService';
import { defaultAccountSelector } from '@src/store/account/selectors';
import { useSelector } from '@src/store/getStore';
import { listAllMasterKeyAccounts } from '@src/store/masterKey/selectors';
import { actionRemoveSelectedReceiver } from '@src/store/receivers/functions';
import { receiversSelector } from '@src/store/receivers/selectors';
import { selectedPrivacySelector } from '@src/store/selectedPrivacy/selectors';
import { forEach, groupBy } from 'lodash';
import React, { useMemo } from 'react';
import Item from './AddressBook.item';
import { filterAddressByKey } from './AddressBook.utils';
import { StyleSheet } from 'react-native';

const ListAllReceivers = () => {
  const selectedPrivacy = useSelector(selectedPrivacySelector.selectedPrivacy);
  const accounts = useSelector(listAllMasterKeyAccounts);
  const defaultAccount = useSelector(defaultAccountSelector);
  const filterBySelectedPrivacy = !!useNavigationParam(
    'filterBySelectedPrivacy',
    {},
  );

  const onSelectedItem = useNavigationParam(
    'onSelectedItem',
    (params: any) => {},
  );

  const {receivers: incognitoAddress} =
    useSelector(receiversSelector)[
      CONSTANT_KEYS.REDUX_STATE_RECEIVERS_IN_NETWORK
    ];
  const {receivers: externalAddress} =
    useSelector(receiversSelector)[
      CONSTANT_KEYS.REDUX_STATE_RECEIVERS_OUT_NETWORK
    ];
  const incognitoAddresses = incognitoAddress.filter(
    item => item?.address !== defaultAccount?.paymentAddress,
  );
  const extAddrFilBySelPrivacy = [
    ...externalAddress.filter(item =>
      filterBySelectedPrivacy
        ? item?.rootNetworkName === selectedPrivacy?.rootNetworkName ||
          (CONSTANT_COMMONS.FACTORIES_EVM_NETWORK.includes(
            item?.rootNetworkName,
          ) &&
            CONSTANT_COMMONS.FACTORIES_EVM_NETWORK.includes(
              selectedPrivacy?.rootNetworkName,
            ))
        : true,
    ),
  ];

  // eslint-disable-next-line no-unused-vars
  const [_, keySearch] = useSearchBox({
    data: [],
    handleFilter: () => filterAddressByKey([], keySearch),
  });

  const accountGroupByMasterKey = useMemo(
    () => groupBy(accounts, item => item.MasterKeyName),
    [accounts],
  );

  const receivers = [];
  forEach(accountGroupByMasterKey, (accounts, masterKeyName) => {
    const keychainsAddresses = accounts
      .filter(
        account =>
          AccountService.getPaymentAddress(account) !==
          AccountService.getPaymentAddress(defaultAccount),
      )
      .map(item => ({
        name: AccountService.getAccountName(item),
        address: AccountService.getPaymentAddress(item),
      }));
    const [_keychainsAddresses] = useSearchBox({
      data: keychainsAddresses,
      handleFilter: () => filterAddressByKey(keychainsAddresses, keySearch),
    });

    if (_keychainsAddresses.length > 0) {
      receivers.push({
        data: _keychainsAddresses,
        label: masterKeyName,
        keySave: CONSTANT_KEYS.REDUX_STATE_RECEIVERS_IN_NETWORK,
      });
    }
  });

  const [_incognitoAddress] = useSearchBox({
    data: incognitoAddresses,
    handleFilter: () => filterAddressByKey(incognitoAddress, keySearch),
  });
  const [_externalAddress] = useSearchBox({
    data: extAddrFilBySelPrivacy,
    handleFilter: () => filterAddressByKey(extAddrFilBySelPrivacy, keySearch),
  });

  receivers.push(
    ...[
      {
        data: _incognitoAddress,
        label: 'Incognito addresses',
        keySave: CONSTANT_KEYS.REDUX_STATE_RECEIVERS_IN_NETWORK,
      },
      {
        data: _externalAddress,
        label: 'External addresses',
        keySave: CONSTANT_KEYS.REDUX_STATE_RECEIVERS_OUT_NETWORK,
      },
    ],
  );

  useFocusEffect(
    React.useCallback(() => {
      actionRemoveSelectedReceiver();
    }, []),
  );

  const disabledSwipe = useNavigationParam('disabledSwipe', false);
  const onSelectedAddress = async (receiver = {name: '', address: ''}) => {
    if (typeof onSelectedItem === 'function') {
      return onSelectedItem(receiver);
    }
  };

  return (
    <ScreenContainer isScroll headerTitle="Address Book">
      <View style={styles.container}>
        {receivers?.map((receiver, index) => (
          <DropdownMenu
            defaultToggle={index === 0}
            sections={[receiver]}
            renderItem={({item}) => {
              return (
                <Item
                  {...{
                    ...item,
                    disabledSwipe,
                    keySave: receiver?.keySave,
                    onPress: () =>
                      onSelectedAddress({...item, keySave: receiver?.keySave}),
                  }}
                />
              );
            }}
            key={index}
            customStyle={[{marginBottom: 30}]}
          />
        ))}
      </View>
    </ScreenContainer>
  );
};
export default ListAllReceivers;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16
  },
});