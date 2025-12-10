import React, {memo, useCallback, useEffect, useState} from 'react';

import NetInfo from '@react-native-community/netinfo';
import {useFocusEffect} from '@react-navigation/native';
import KeepAwake from '@sayem314/react-native-keep-awake';
import ButtonBasic from '@src/components/Button/ButtonBasic';
import {LoadingContainer, Text, Text3, View, View2} from '@src/components/core';
import {navigateToMainTabBar} from '@src/router/NavigationServices';
import {login} from '@src/services/auth';
import {ExHandler} from '@src/services/exception';
import {setTokenHeader} from '@src/services/http';
import Server from '@src/services/wallet/Server';
import {wizardSelector} from '@src/store/getStarted/selectors';
import {useSelector} from '@src/store/getStore';
import {requestFetchHome} from '@src/store/home/functions';
import {
  actionLoadInitial,
  loadAllMasterKeyAccounts,
  requestLoadDefaultWallet,
} from '@src/store/masterKey/functions';
import {requestFetchPairs} from '@src/store/pairlist/functions';
import {requestFetchProfile} from '@src/store/profile/functions';
import {FONTS} from '@src/styles';
import {StyleSheet} from 'react-native';
import SplashScreen from 'react-native-splash-screen';
import useAsyncFn from 'react-use/lib/useAsyncFn';
import Wizard from '../Wizard';
import style from './style';

import {ScreenContainer} from '@src/components/ScreenContainer';
import {initialMasterKeySelector} from '@src/store/masterKey/selectors';
import {requestCheckUnreadNews} from '@src/store/notification/functions';
import {requestFetchListPools} from '@src/store/pdexV3/pools/functions';
import {getVideoTutorial} from '@src/store/settings/functions';
import {newUserTutorialSelector} from '@src/store/settings/selectors';
import TutorialScreen from '../Tutorial';
import Welcome from './Welcome';

const GetStartedScreen = memo(() => {
  const {masterKeyList} = useSelector(initialMasterKeySelector);
  const newUser = useSelector(newUserTutorialSelector);

  const {isFetching} = useSelector(wizardSelector);
  const [checking, setChecking] = useState(false);
  const [connected, setConnected] = useState(false);

  const checkStatusNetwork = useCallback(async () => {
    try {
      setChecking(true);
      const {isConnected} = await NetInfo.fetch();
      await setConnected(!!isConnected);
    } catch (error) {
      new ExHandler(error).showErrorToast();
    } finally {
      setChecking(false);
    }
  }, []);

  const [{loading: loadingFetchData, error: errorFetchData}, fetchData] =
    useAsyncFn(async () => {
      await actionLoadInitial(); // done
    }, []);

  const [
    {loading: loadingFetchTutorial, error: errorFetchTutorial},
    fetchTutorial,
  ] = useAsyncFn(async () => {
    await getVideoTutorial(); // done
  }, []);

  const [
    {loading: loadingFetchConfigs, error: errorFetchConfigs},
    fetchConfigs,
  ] = useAsyncFn(async () => {
    await fetchHomeConfigs();
  }, []);

  const fetchHomeConfigs = useCallback(async () => {
    try {
      await requestFetchHome(); // not need to call
      await requestCheckUnreadNews(); // done
    } catch (error) {
      console.log('Fetching configuration for home failed.', error);
    }
  }, []);

  const configsApp = useCallback(async () => {
    console.time('CONFIGS_APP');
    let hasError;
    let token;
    try {
      try {
        if (typeof (global as any).login === 'function') {
          token = await (global as any).login();
          setTokenHeader(token);
        }
      } catch (error) {
        console.log('CANT LOAD NEW ACCESS TOKEN');
        hasError = true;
      } finally {
        if (!token || hasError) {
          console.log('CANT LOAD NEW ACCESS TOKEN token');
        }
      }

      //TODO:
      login(); // done
      await requestFetchProfile(); //done

      //TODO: Analytics here, do later
      // dispatch(requestUpdateMetrics(ANALYTICS.ANALYTIC_DATA_TYPE.OPEN_APP));
      requestFetchListPools(); // not yet
      requestFetchPairs(); // not yet todo
      const servers = await Server.get();
      if (!servers || servers?.length === 0) {
        await Server.setDefaultList();
      }
      await requestLoadDefaultWallet(); // not yet
      await loadAllMasterKeyAccounts(); // not yet
    } catch (error) {
      hasError = !!error;
      // await setError(getErrorMsg(error) || '');
      throw error;
    }
    console.timeEnd('CONFIGS_APP');
    if (!hasError) {
      setTimeout(() => {
        navigateToMainTabBar();
      }, 2000);
    }
  }, []);

  const onRetry = useCallback(async () => {
    try {
      await configsApp();
    } catch {
      //
    }
  }, [configsApp]);

  useEffect(() => {
    fetchTutorial();
    fetchData();
  }, []);

  useEffect(() => {
    checkStatusNetwork();
    onRetry();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchHomeConfigs();
    }, []),
  );

  useEffect(() => {
    fetchConfigs();
  }, []);

  if (loadingFetchData || loadingFetchTutorial) {
    return <LoadingContainer />;
  }
  if (masterKeyList.length === 0 || !masterKeyList) {
    return <Welcome />;
  }

  if (newUser) {
    return <TutorialScreen />;
  }

  if (checking) {
    return <LoadingContainer size="large" />;
  }
  if (!connected) {
    return (
      <View style={styles.container} borderTop>
        <Text style={styles.text}>
          Your internet connection is currently unstable. Please check your
          network settings and try again!
        </Text>
        <ButtonBasic
          btnStyle={styles.btnStyle}
          title="Try again"
          onPress={checkStatusNetwork}
          titleStyle={styles.titleStyle}
        />
      </View>
    );
  }

  if (isFetching) {
    return <Wizard />;
  }

  return (
    <ScreenContainer>
      <View style={{flex: 1}}>
        <KeepAwake />
        <View2 style={[style.container, {paddingHorizontal: 24}]}>
          <View2 style={style.getStartedBlock}>
            <Text style={[style.title, style.centerText]}>
              {'Entering privacy mode\nfor your crypto...'}
            </Text>
          </View2>
          {!!errorFetchConfigs && !loadingFetchConfigs && (
            <>
              <Text3 style={[style.errorMsg, style.centerText]}>
                {errorFetchConfigs.message}
              </Text3>
              <ButtonBasic
                btnStyle={style.retryBtn}
                title="Retry"
                onPress={onRetry}
              />
            </>
          )}
        </View2>
      </View>
    </ScreenContainer>
  );
});

export default GetStartedScreen;

const styles = StyleSheet.create({
  safeAreaView: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    textAlign: 'center',
    fontFamily: FONTS.NAME.medium,
    fontSize: FONTS.SIZE.regular,
    lineHeight: FONTS.SIZE.regular + 3,
  },
  btnStyle: {
    marginTop: 15,
    width: 100,
    height: 40,
  },
  titleStyle: {
    fontFamily: FONTS.NAME.medium,
    fontSize: FONTS.SIZE.regular,
    lineHeight: FONTS.SIZE.regular + 3,
  },
});
