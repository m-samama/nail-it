import i18n from '../i18n/i18n';
import {I18nManager} from 'react-native';

export const isHebrew = () => i18n.language === 'he';

export const isRTL = () => I18nManager.isRTL;

export const getFontFamily = () => (isHebrew() ? 'NotoSans-Regular' : 'System');

export const getTextStyle = () => {
  return {
    fontFamily: getFontFamily(),
    lineHeight: isHebrew() ? 20 : undefined,
    letterSpacing: isHebrew() ? -0.01 : 0,
    textAlign: 'start',
  };
};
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
