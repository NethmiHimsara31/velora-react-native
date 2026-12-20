// Alert that works on mobile AND web.
// React Native's Alert.alert does nothing in the browser, so on web we use window.alert / window.confirm.
import { Alert as RNAlert, Platform } from 'react-native';

export const Alert = {
  alert(title, message, buttons) {
    if (Platform.OS !== 'web') return RNAlert.alert(title, message, buttons);

    const text = [title, message].filter(Boolean).join('\n\n');
    // simple info alert (0 or 1 button)
    if (!buttons || buttons.length <= 1) {
      window.alert(text);
      if (buttons && buttons[0] && buttons[0].onPress) buttons[0].onPress();
      return undefined;
    }
    // confirm dialog: OK runs the main (non-cancel) button, Cancel runs the cancel button
    const cancel = buttons.find((b) => b.style === 'cancel');
    const action = buttons.find((b) => b !== cancel) || buttons[0];
    const ok = window.confirm(text);
    const chosen = ok ? action : cancel;
    if (chosen && chosen.onPress) chosen.onPress();
    return undefined;
  },
};
