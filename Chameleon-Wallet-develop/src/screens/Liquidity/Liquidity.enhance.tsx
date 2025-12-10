import React, { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import debounce from 'lodash/debounce';
import { actionFeeCreatePool, actionInitContribute, actionInitCreatePool, actionInitRemovePool, actionFree } from '@src/store/pdexV3/liquidity/functions';
import { switchAccountSelector } from '@src/store/account/selectors';
import { actionRefresh } from '@src/store/pdexV3/homePdexV3/functions';
import ErrorBoundary from 'react-native-error-boundary';

const withLiquidity = (WrappedComp: any) => (props: any) => {
  const dispatch = useDispatch();
  const switching = useSelector(switchAccountSelector);
  const onInitContribute = () => dispatch(actionInitContribute());
  const _debounceInitContribute = useCallback(debounce(onInitContribute, 300), []);
  const onInitRemovePool = () => dispatch(actionInitRemovePool());
  const _debounceInitRemovePool = useCallback(debounce(onInitRemovePool, 300), []);
  const onFreeCreatePool = () => dispatch(actionFeeCreatePool());
  const onInitCreatePool = () => dispatch(actionInitCreatePool());
  const _debounceInitCreatePool = useCallback(debounce(onInitCreatePool, 300), []);
  const onRefreshPool = () => dispatch(actionRefresh());
  const _debounceRefreshPool = useCallback(debounce(onRefreshPool, 300), []);
  const onFree = () => dispatch(actionFree());
  const _debounceFree = useCallback(debounce(onFree, 100), []);

  useEffect(() => {
    if (switching) return;
    _debounceRefreshPool();
  }, [switching]);
  useEffect(() => {
    return () => _debounceFree();
  }, []);
  return (
    <ErrorBoundary>
      <WrappedComp
        {...{
          ...props,
          onInitContribute: _debounceInitContribute,
          onInitRemovePool: _debounceInitRemovePool,
          onInitCreatePool: _debounceInitCreatePool,

          onFreeCreatePool,
        }}
      />
    </ErrorBoundary >
  );
};

export default withLiquidity;
