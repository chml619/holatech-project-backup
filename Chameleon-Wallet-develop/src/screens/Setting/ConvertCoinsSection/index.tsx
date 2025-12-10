import React, { useCallback } from 'react';
import { SectionItem as Section } from '../Section';
import { ConvertIcon } from '@components/Icons';
import { navigateToConvertTokenList } from '@src/router/NavigationServices';


const ConvertCoinsSection = React.memo(() => {
  const handleGoConvert = useCallback(() => {
    navigateToConvertTokenList();
  }, []);

  return (
    <Section
      data={{
        title: 'Convert v1 to v2 coins',
        desc: 'Convert coins for each keychain',
        handlePress: handleGoConvert,
        icon: <ConvertIcon />
      }}
    />
  );
});

export default ConvertCoinsSection;
