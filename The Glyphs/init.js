// The engine. Feel free to check out the source code.
import createNovel from '../lib/nwrap.js';

// Here is a visual novel script written by the author. Comments act as a built-in tutorial.
import myStory from './story.js';

// A minigame about catching falling leaves.
import playMiniGame from './minigame.js';

// The screens are a fixed 1280×800 stage scaled as a whole, so the background
// images and the clickable areas keep their relative positions on any screen.
// The novel UI is not scaled; it adapts on its own (see style.css).
const stage = document.getElementById('game');

function fitStage() {
  if (!stage.clientWidth || !stage.clientHeight) {
    return;
  }
  const scale = Math.min(stage.clientWidth / 1280, stage.clientHeight / 800);
  stage.style.setProperty('--stage-scale', scale);
}

fitStage();
if (typeof ResizeObserver === 'function') {
  new ResizeObserver(fitStage).observe(stage);
} else {
  window.addEventListener('resize', fitStage);
}

// Makes a new novel from the scenes given. Returns a (promised) handle with a set of useful methods.
const novel = await createNovel(

  // Unique name used to differentiate between progress saves.
  'the_glyphs',

  // A function or array of functions that return dictionaries of novel scenes. Look "story.js" for more.
  myStory,

  // Initial params, none is obligatory. Default values can be seen in the engine file.
  {
    $: {                           // This is where all the game progress data should be stored,
      FISH: 0, STAR: 0, LEAF: 0    // must be JSON-serializable to saves to work properly. Empty
    },                             // object by default.

    firstScene: 'start',           // Entry point of the novel, defaults to "start". Set to null to prevent the game from starting automatically.
    devMode: true,                 // Allows the engine to output logs. Essential during development.
    restoreFromSlot: 'autosave',   // The game tries to load from the specified slot, "autosave" by default.
    startOver: false,              // Should the game ignore the save data and start over? False by default.
    noSaveLoad: false,             // Do not save or load the game state. Useful when creating very short stories. Defaults to false.
    noKeyboard: false,             // Ignore keyboard controls. Default is false.

    useLocationHash: true,         // If true, the game will store its state as the hash of the window location (URL). This can be a great
                                   // help during development, as it allows you to visually track the state of the game, create bookmarks
                                   // to quickly return to any state, and navigate through states using the browser's back and forward buttons.
                                   // Defaults to false, which means using the browser's local storage to store game state.
    
    callbacks: [                   // Callbacks for standard events can be set as a single object or an array
      getCallbacks()               // of objects, for example: [{ onShow: f1, onHide: f2 }, { onShow: f3 }].
    ],                             // Full list of the callbacks can be seen in the engine file.

    ext: {                         // The engine itself does not help with anything except character conversations,
      showScreen, playMiniGame     // so sometimes you'll need a bunch of your own custom functions.
    },                             // To easily throw them into the scenes, "ext" object can be used.

    cssPrefix: 'novel',            // Engine will use this when searching for CSS styles. Default is "novel".

    watchedAttr: 'nw-event',       // If set, the engine will automatically track elements with this attribute,
                                   // and trigger the corresponding event when they are clicked. The engine
                                   // will also apply some CSS classes to those elements, which is useful for
                                   // displaying the element's status. See the nwrap.css for details.

    imagesPath: './assets/chars',  // Path to folder with novel characters' portraits.
    imagesType: 'png',             // File extension of your character portraits. Default is png.
    appendTo: '#game',             // Where the novel element should be placed. Defaults to document.body.

    // -- Advanced parameters. None of them are used here. --

    implementations: {},             // Here you can replace some internal engine methods. For example, the way to save and load.
    delays: {},                      // Here you can set some engine's animation delays. See the engine file for a list of them.
    defaultAlign: 'right',           // Starting alignment of each character. Default is "right", other possible is "left".
    multiLangSplitRegex: /\s+>>\s+/, // Engine allows multilingual strings, like "Thank you! >> Danke!". /\s+>>\s+/ by default.
    language: -1,                    // Which part of the split string should be shown. Default: -1 (i.e. no translation).
  }

);

// The novel is ready. Here we can make some preparations using the novel handle.
// ...

// But now let's just run it!
novel.run();

// --------------------------------------------------------------------
// The code below is for creating interactive elements on game screens.
// The engine does not dictate how to create them. I chose html as the
// simplest way. For the structure of the game window, see "index.html".
// --------------------------------------------------------------------

// I wrapped the callbacks in a function just so I could place them after the createNovel() call.
function getCallbacks() {
  const colors = {
    red: '#e67857',
    blue: '#6dc1f2',
    white: '#eeeeee',
    yellow: '#eebb44'
  };
  return {
    onTaggedPart(elem, tags) {
      elem.style.color = colors[tags[0]] || tags[0];
      if (tags.includes('italic')) {
        elem.style.fontStyle = 'italic';
      }
    },
    // Fires when a field is set in the game data object ($).
    // [Note] Changes to nested structures are not tracked.
    onStateChange(prop, _value) {
      switch (prop) {
        case 'FISH': novel.log('🐠', 'First clue found!'); break;
        case 'STAR': novel.log('⭐', 'Second clue found!'); break;
        case 'LEAF': novel.log('🍃', 'Last clue found!'); break;
      }
    },
    onGameEnd(result) {
      switch (result) {
        case 0: novel.clearSaveSlot(); window.location.reload(); break;
        case 1: window.location = 'https://github.com/uteal/novelwrapper'; break;
      }
    }
  };
}

// Makes a chosen screen visible, returning an "await"able promise that resolves in a short period of time.
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(el => el.classList.add('hidden'));
  document.querySelector('#' + screenId).classList.remove('hidden');
  return novel.sleep(1000);
}

// Assign a corresponding image to each element of the "screen" class.
document.querySelectorAll('.screen').forEach((el) => {
  el.style.backgroundImage = `url('./assets/screens/${el.getAttribute('id')}.jpg')`;
});

// Clickables are placed in their places from here.
document.querySelectorAll('.clickable').forEach((el) => {
  el.style.top = el.getAttribute('y') + 'px';
  el.style.left = el.getAttribute('x') + 'px';
  const d = parseInt(el.getAttribute('d') || '100');
  el.style.width = d + 'px';
  el.style.height = d + 'px';
  el.style.marginLeft = -d / 2 + 'px';
  el.style.marginTop = -d / 2 + 'px';
});

// Just to make it visible in browser console.
window.novel = novel;
