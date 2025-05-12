import i18n from '../i18n/i18n';
import {I18nManager} from 'react-native';

export const isHebrew = i18n.language === 'he';

export const isRTL = I18nManager.isRTL;

export const getFontFamily = () => (isHebrew ? 'NotoSans-Regular' : 'System');

export const getFlexDirection = base =>
  base === 'row'
    ? isRTL
      ? 'row-reverse'
      : 'row'
    : base === 'row-reverse'
    ? isRTL
      ? 'row'
      : 'row-reverse'
    : base === 'column'
    ? isRTL
      ? 'column-reverse'
      : 'column'
    : base === 'column-reverse'
    ? isRTL
      ? 'column'
      : 'column-reverse'
    : base; // fallback for custom cases

export const getTextAlign = () => (isRTL ? 'right' : 'left');

export const getAlign = (base = 'flex-start') =>
  isRTL
    ? base === 'flex-start'
      ? 'flex-end'
      : base === 'flex-end'
      ? 'flex-start'
      : base
    : base;
