import React, { useCallback } from 'react';
import { ConvertIcon } from '@components/Icons';
import { navigateToConvertToUnifiedToken } from '@src/router/NavigationServices';
import { SectionItem as Section } from '../Section';


const ConvertToUnifiedTokenSection = React.memo(() => {
  const handleGoConvert = useCallback(() => {
    navigateToConvertToUnifiedToken();
  }, []);

  return (
    <Section
      data={{
        title: 'Unify coins',
        desc: 'Unify coins for each keychain',
        handlePress: handleGoConvert,
        icon: <ConvertIcon />,
      }}
    />
  );
});

export default ConvertToUnifiedTokenSection;
