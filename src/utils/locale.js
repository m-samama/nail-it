import i18n from '../i18n/i18n';
import {I18nManager} from 'react-native';

export const isHebrew = i18n.language === 'he';
export const isRTL = I18nManager.isRTL;
export const getFontFamily = () => (isHebrew ? 'NotoSans-Regular' : 'System');
