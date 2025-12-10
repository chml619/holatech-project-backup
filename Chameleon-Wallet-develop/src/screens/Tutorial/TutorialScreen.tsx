import Header from '@src/components/Header/Header';
import WrapContainer from '@src/components/WrapContainer';
import { goBack, navigateToGetStarted } from '@src/router/NavigationServices';
import { useSelector } from '@src/store/getStore';
import { setNewUserTutorial } from '@src/store/settings';
import {
  newUserTutorialSelector,
  videosSelector,
} from '@src/store/settings/selectors';
import React, { memo, useCallback, useState } from 'react';
import { ScrollView } from 'react-native';
import Button from '../InitMasterKey/components/Button';
import { Video } from './components/Video';
import { useAuth } from '@src/context/AuthContext';

const TutorialScreen = memo(() => {
  const videos = useSelector(videosSelector);
  const isNewUser = useSelector(newUserTutorialSelector);

  const [displayIndex, setDisplayIndex] = useState(0);

  //TODO: REMOVE THIS WHEN APIs ready
  const { login } = useAuth();

  const onPressExpand = useCallback((index: number) => setDisplayIndex(index), []);

  const renderVideo = useCallback(
    (item: any, index: number) => (
      <Video
        key={item.video}
        {...item}
        index={index}
        displayIndex={displayIndex}
        onPressExpand={onPressExpand}
      />
    ),
    [displayIndex, onPressExpand],
  );

  const onGoBack = useCallback(() => {
    if (isNewUser) {
      goBack();
    } else {
      setNewUserTutorial(false);
      navigateToGetStarted();
    }
  }, [isNewUser]);

  const onLogin = useCallback(() => {
    // Trigger login and user will be redirected to main screen
    //TODO: REMOVE THIS WHEN APIs ready
    login();
  }, []);

  return (
    <WrapContainer>
      <Header title="Tutorial" onGoBack={onGoBack} />
      <ScrollView
        style={[{ paddingHorizontal: 0 }]}>
        {(videos || []).map(renderVideo)} 
      </ScrollView>
      <Button
        onPress={onLogin}
        style={{ marginHorizontal: 16, marginTop: 16 }}
        label="Let's go"
      />
    </WrapContainer>
  );
});

export default TutorialScreen;
