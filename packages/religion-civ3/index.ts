import { defaultGame } from '@civ-clone/core-game/defaultGame';
import registerFaithPrice from './registerFaithPrice';

// The plugin loader imports this for its side effects, after the add-on.
registerFaithPrice(defaultGame);

export { registerFaithPrice };
