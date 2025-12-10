import { Text } from '@components/core/index';
import { useNavigation } from '@react-navigation/native';
import BtnScanQrCode from '@src/components/Button/BtnScanQrCode';
import { CssView } from '@src/components/core/CssView';
import Header from '@src/components/Header/Header';
import { useNavigationParams } from '@src/hooks';
import { ROUTE_NAMES } from '@src/router';
import {
  navigateToQRCodeScanner,
  navigateToTutorial,
} from '@src/router/NavigationServices';
import { useSelector } from '@src/store/getStore';
import {
  actionLoadInitial,
  importMasterKey,
  initMasterKey,
} from '@src/store/masterKey/functions';
import { masterKeysSelector } from '@src/store/masterKey/selectors';
import { COLORS, THEME } from '@src/styles';
import { validateMnemonicWithOtherKeys, validateName } from '@src/utils/string';
import _ from 'lodash';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Button from '../InitMasterKey/components/Button';
import Input from '../InitMasterKey/components/Input';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { ScreenContainer } from '@src/components/ScreenContainer';

const InitImportMasterKeyScreen = () => {
  const { redirect, init: isInit } = useNavigationParams<{
    redirect: string;
    init: boolean;
  }>();
  const navigation = useNavigation();
  const masterKeys = useSelector(masterKeysSelector);
  const [name, setName] = useState('');
  const [phrase, setPhrase] = useState('');
  const [error, setError] = useState('');
  const [incorrect, setIncorrect] = useState(false);
  const [importing, setImporting] = useState(false);

  const handleNext = useCallback(async () => {
    try {
      const trimmedPhrase = _.trim(phrase);
      const trimmedName = _.trim(name);

      setImporting(true);
      handleImport(trimmedPhrase, trimmedName, masterKeys);
    } catch (e: any) {
      setError(e?.message || '');
      setImporting(false);
    }
  }, [phrase, name, masterKeys]);

  const handleImport = useCallback(
    _.debounce(async (trimmedPhrase, trimmedName, masterKeys) => {
      try {
        if (!isInit) {
          // TODO: REMOVE THIS WHEN APIs ready
          if (!__DEV__) {
            validateMnemonicWithOtherKeys(trimmedPhrase, masterKeys);
            validateName(trimmedName, masterKeys);
            await importMasterKey({
              name: trimmedName,
              mnemonic: trimmedPhrase,
            });
          }
          navigation.navigate(redirect as any || ROUTE_NAMES.MasterKeys, {
            refresh: new Date().getTime(),
          });
        } else {
          // TODO: REMOVE THIS WHEN APIs ready
          if (!__DEV__) {
            await initMasterKey(trimmedName, trimmedPhrase);
            await actionLoadInitial();
          }
          navigateToTutorial();
        }
      } catch (e: any) {
        setError(e?.message || '');
      } finally {
        setImporting(false);
      }
    }, 1000),
    [],
  );

  useEffect(() => {
    setError('');
    setIncorrect(false);
  }, [phrase, name]);

  const qrCodeButton = useMemo(() => (
    <BtnScanQrCode
      onPress={() => {
        navigateToQRCodeScanner({
          onScanComplete: (data: string) => {
            if (data) {
              setPhrase(data);
            }
          },
        });
      }}
    />
  ), []);

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={"padding"}
        style={{flex: 1}}
      >
        <Header title="Import master key" />
        <View style={styles.wrapContainer}>
          <CssView flex={1}>
            <Input
              onChangeText={setName}
              label="Master key name"
              placeholder="Master key name"
              value={name}
              containerStyle={{ marginBottom: 24 }}
            />
            <Input
              onChangeText={setPhrase}
              label="Recovery phrase"
              placeholder="cat dog make ..."
              value={phrase}
              style={styles.input}
              autoCapitalize="none"
              rightComponent={qrCodeButton}
            />
            {!!error && <Text style={styles.error}>{error}</Text>}
          </CssView>
          <Button
            label={
              incorrect ? 'Incorrect phrase' : importing ? 'Importing...' : 'Import'
            }
            onPress={handleNext}
            disabled={
              !!error ||
              importing ||
              incorrect ||
              _.trim(name || '').length === 0 ||
              _.trim(phrase || '').length === 0
            }
          />
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

export default InitImportMasterKeyScreen;

const styles = StyleSheet.create({
  wrapContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  input: {
    marginBottom: 0,
  },
  error: {
    ...THEME.text.regularTextMotto,
    color: COLORS.orange,
    marginTop: 15,
    fontSize: 14,
  },
});