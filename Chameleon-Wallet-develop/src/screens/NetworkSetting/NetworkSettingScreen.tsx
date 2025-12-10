import { LoadingContainer } from '@src/components/core';
import { ScreenContainer } from '@src/components/ScreenContainer';
import { storage } from '@src/services/storage';
import ToastService from '@src/services/ToastService';
import {
  default as Server
} from '@src/services/wallet/Server';
import { actionFetchServers } from '@src/store/setting/functions';
import { onClickView } from '@src/utils/ViewUtil';
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { Divider } from 'react-native-paper';
import NetworkItem from './NetworkItem';

const NetworkSettingScreen = () => {
  const [servers, setServers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeNetworkId, setActiveNetworkId] = useState(null);

  const loadServerList = useCallback(() => {
    setIsLoading(true);
    Server.get()
      .then(async (servers: any[]) => {
        setServers(servers);
        await actionFetchServers();
      })
      .catch(() => {
        ToastService.showError(
          'Something went wrong. Please refresh the screen.',
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const handleSetDefaultNetwork = useCallback(async (network: string) => {
    try {
      await Server.setDefault(network);
      const walletDBClone = (await storage.getItem('Wallet_Clone')) ?? '';
      const walletDB = (await storage.getItem('Wallet')) ?? '';
      await storage.setItem('Wallet_Clone', JSON.stringify(walletDB));
      await storage.setItem('Wallet', JSON.stringify(walletDBClone));
      ToastService.show('You successfully changed networks.');
    } catch {
      ToastService.showError('Something went wrong. Please try again.');
    }
  }, []);

  const findDefaultNetwork = useCallback(() => {
    const found = servers?.find((_: any) => _.default);
    setActiveNetworkId(found?.id);
  }, [servers]);

  const handleActive = async (network: any) => {
    await handleSetDefaultNetwork(network);

  };

  const renderItem = useCallback(({item}: {item: any}) => {
    return (
      <NetworkItem
        key={item?.id}
        network={item}
        active={item?.id === activeNetworkId}
        onActive={onClickView(() => handleActive(item))}
      />
    );
  }, [activeNetworkId]);

  useEffect(() => {
    loadServerList();
  }, []);

  useEffect(() => {
    findDefaultNetwork();
  }, [servers]);

  if (isLoading) {
    return <LoadingContainer />;
  }

  return (
    <ScreenContainer
      headerTitle="Network Setting"
      containerStyle={styles.wrapContainer}>
      <FlatList
        contentContainerStyle={styles.container}
        ItemSeparatorComponent={() => <Divider />}
        data={servers}
        keyExtractor={item => item?.id}
        renderItem={renderItem}
      />
    </ScreenContainer>
  );
};

export default NetworkSettingScreen;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#FFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  wrapContainer: {
    paddingHorizontal: 16,
  },
  header: {
    backgroundColor:'#FFF'
  },
});
