import { Text, View } from '@components/core';
import { COLORS, THEME } from '@src/styles';
import React, { useCallback, useEffect, useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import { CheckBox } from 'react-native-elements';

import Header from '@src/components/Header/Header';
import WrapContainer from '@src/components/WrapContainer';
import { goBack, navigateToInitMasterKeyPhrase, navigateToMasterKeyPhrase } from '@src/router/NavigationServices';
import { useSelector } from '@src/store/getStore';
import { masterKeysSelector } from '@src/store/masterKey/selectors';
import { validateName } from '@src/utils/string';
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useTheme } from 'styled-components/native';
import Button from './components/Button';
import Input from './components/Input';

const checkedIconSrc = require('@src/assets/images/icons/checked-checkbox.png');
const uncheckedIconSrc = require('@src/assets/images/icons/unchecked-checkbox.png');

const InitMasterKeyScreen = ({ route }: { route: any }) => {
  const masterKeys = useSelector(masterKeysSelector);
  const theme = useTheme()

  const isInit = route.params?.init

  const [checked, setChecked] = useState(false);
  const [error, setError] = useState('');
  const [name, setName] = useState('');

  const handleImport = useCallback(() => {
    try {
      if (!name.trim()) {
        setError('Master key name is required');
        return;
      }
      
      const data = { name, isInit };
      validateName(name, masterKeys);

      if (isInit) {
        navigateToInitMasterKeyPhrase({ data });
      } else {
        navigateToMasterKeyPhrase({ data });
      }
    } catch (e: any) {
      setError(e?.message || '');
    }
  }, [name, isInit, masterKeys]);

  const handleBack = useCallback(() => {
    goBack();
  }, []);

  const handleCheckbox = useCallback(() => {
    setChecked(!checked);
  }, [checked]);

  useEffect(() => {
    setError('');
  }, [name]);

  return (
    <WrapContainer>
      <Header title="Create master key" onGoBack={handleBack} />
      <KeyboardAwareScrollView
        bottomOffset={50}
        contentContainerStyle={styles.containerKeyboard}
      >
        <View style={styles.container}>
          <Input
            onChangeText={setName}
            placeholder="Master Key Name"
            value={name}
          />
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Text style={styles.desc}>
            The next screen will contain 12 special words that will allow you to recover your funds.
            {('\n\n')}
            Be prepared to record them in a safe place. If anyone gains access to them, they will gain access to your funds.
          </Text>
          <View style={styles.checkboxWrapper}>
            <CheckBox
              title="I accept that if I lose these words, I will lose access to my funds."
              checked={checked}
              onPress={handleCheckbox}
              containerStyle={styles.checkbox}
              textStyle={[styles.checkboxTitle, { color: theme.text1 }]}
              checkedIcon={<Image source={checkedIconSrc} />}
              uncheckedIcon={<Image source={uncheckedIconSrc} />}
              checkedColor='red'
            />
          </View>
        </View>
        <Button
          label="I'm ready"
          onPress={handleImport}
          disabled={!checked}
          style={{ marginHorizontal: 16, marginTop: 16 }}
        />
      </KeyboardAwareScrollView>
    </WrapContainer>
  );
};

export default InitMasterKeyScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  containerKeyboard: {
    flexGrow: 1,
  },
  desc: {
    ...THEME.text.mediumText,
    marginTop: 48,
  },
  error: {
    ...THEME.text.regularTextMotto,
    color: COLORS.orange,
    marginBottom: 15,
    marginTop: 4,
    fontSize: 14,
  },
  checkboxWrapper: {
    marginTop: 48,
    marginLeft: -10,
  },
  checkbox: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    padding: 0,
    marginTop: -20,
  },
  checkboxTitle: {
    ...THEME.text.mediumTextMotto,
    marginTop: 20,
  },
});