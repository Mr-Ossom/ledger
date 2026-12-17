const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadModule } = require('./loadModule.cjs');

const esm = '@babel/plugin-transform-modules-commonjs';
const jsx = '@babel/plugin-transform-react-jsx';
const terms = loadModule('src/constants/terms.js', {}, [esm]);

test('terms acceptance stores only a per-account, per-version acceptance receipt', async () => {
  const receipts = new Map();
  const stamp = Symbol('server timestamp');
  const firebase = {
    doc: (_, ...segments) => segments.join('/'),
    getDoc: async record => ({ data: () => receipts.get(record) }),
    runTransaction: async (_, callback) => callback({
      get: async record => ({ exists: () => receipts.has(record) }),
      set: (record, receipt) => receipts.set(record, receipt),
    }),
    serverTimestamp: () => stamp,
  };
  const load = TERMS_VERSION => loadModule('src/lib/termsAcceptance.js', {
    'firebase/firestore': firebase,
    '@react-native-async-storage/async-storage': {},
    './firebase': { db: {} },
    '../constants/terms': { TERMS_VERSION },
  }, [esm]);
  const { acceptTerms, hasAcceptedTerms } = load(terms.TERMS_VERSION);
  assert.equal(await hasAcceptedTerms('shop-a'), false);
  await acceptTerms('shop-a');
  const key = 'accounts/shop-a/termsAcceptances/' + terms.TERMS_VERSION;
  const first = receipts.get(key);
  assert.deepEqual(first, { version: terms.TERMS_VERSION, acceptedAt: stamp });
  await acceptTerms('shop-a');
  assert.equal(receipts.get(key), first);
  assert.equal(receipts.size, 1);
  assert.equal(await hasAcceptedTerms('shop-a'), true);
  assert.equal(await hasAcceptedTerms('shop-b'), false);
  assert.equal(await load('future').hasAcceptedTerms('shop-a'), false);
});

function createScreen(path, navigation) {
  let index = 0;
  const state = [];
  const react = {
    createElement(type, props, ...children) {
      return typeof type === 'function'
        ? type(props ?? {})
        : { type, props: props ?? {}, children };
    },
    useState(initial) {
      const slot = index++;
      if (!(slot in state)) state[slot] = initial;
      return [state[slot], value => {
        state[slot] = typeof value === 'function' ? value(state[slot]) : value;
      }];
    },
  };
  const native = { StyleSheet: { create: styles => styles } };
  for (const type of ['ScrollView', 'Text', 'TextInput', 'TouchableOpacity', 'View']) native[type] = type;
  const { default: Screen } = loadModule(path, {
    react, 'react-native': native, '../constants': { COLORS: {} },
  }, [jsx, esm]);
  return (afterSetup = false) => {
    index = 0;
    return Screen({ navigation, route: { params: { afterSetup } } });
  };
}

function elements(node) {
  if (Array.isArray(node)) return node.flatMap(elements);
  return node && typeof node === 'object' ? [node, ...node.children.flatMap(elements)] : [];
}
function hasText(tree, pattern) {
  return elements(tree).some(node => node.type === 'Text' && node.children.some(value =>
    typeof value === 'string' && pattern.test(value)));
}
function button(tree, label) {
  return elements(tree).find(node => node.props.accessibilityRole === 'button' &&
    node.children.some(child => child?.type === 'Text' && child.children.includes(label)));
}

test('practice tour records and filters sample entries without a database dependency', () => {
  const routes = [];
  const navigation = { canGoBack: () => true, replace: name => routes.push(name) };
  const render = createScreen('src/screens/AppTour.js', navigation);
  const setAmount = value => elements(render(true)).find(node => node.type === 'TextInput').props.onChangeText(value);
  setAmount('0');
  assert.equal(button(render(true), 'Save sample sale').props.disabled, true);
  setAmount('42,50');
  button(render(true), 'Save sample sale').props.onPress();
  assert.ok(hasText(render(true), /42\.50$/));
  button(render(true), 'Expenses').props.onPress();
  assert.ok(hasText(render(true), /No sample entries/));
  button(render(true), 'Continue').props.onPress();
  button(render(true), 'Save sample expense').props.onPress();
  assert.ok(hasText(render(true), /30\.50$/));
  button(render(true), 'Finish tour').props.onPress();
  assert.deepEqual(routes, ['Main']);
});

test('skip leaves the initial tour, and Help replay returns to Help', () => {
  const routes = [];
  const navigation = {
    canGoBack: () => true,
    replace: name => routes.push('replace:' + name),
    push: name => routes.push('push:' + name),
    goBack: () => routes.push('back'),
  };
  const render = createScreen('src/screens/AppTour.js', navigation);
  const help = createScreen('src/screens/Help.js', navigation);
  button(render(true), 'Skip tour').props.onPress();
  button(help(), 'Replay app tour').props.onPress();
  button(render(), 'Skip tour').props.onPress();
  assert.deepEqual(routes, ['replace:Main', 'push:AppTour', 'back']);
});
