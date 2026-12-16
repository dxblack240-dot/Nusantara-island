import { EventBus } from './core/EventBus.js';
import { SaveManager } from './core/SaveManager.js';
import { EconomyManager } from './core/EconomyManager.js';
import { ProfileManager } from './core/ProfileManager.js';
import { AudioManager } from './core/AudioManager.js';
import { AppController } from './lobby/AppController.js';

const bus = new EventBus();
const save = new SaveManager();
const state = save.load();
const economy = new EconomyManager(state, bus, save);
const profile = new ProfileManager(state, bus, save);
const audio = new AudioManager(state.settings);

const root = document.getElementById('app');
const app = new AppController({ root, state, bus, save, economy, profile, audio });
app.start();
