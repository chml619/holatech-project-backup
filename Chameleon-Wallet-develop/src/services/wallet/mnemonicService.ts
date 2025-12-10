import { newMnemonic } from 'chameleon-chain-web-js/build/wallet';

export const generateNewMnemonic = () => {
  return newMnemonic();
};
