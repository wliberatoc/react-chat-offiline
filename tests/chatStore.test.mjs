import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

const savedItems = new Map();
globalThis.localStorage = {
  getItem: (key) => savedItems.get(key) ?? null,
  setItem: (key, value) => savedItems.set(key, value),
  removeItem: (key) => savedItems.delete(key),
};

const { selectActiveConversation, useChatStore } = await import('../src/stores/chat.ts');

const state = () => useChatStore.getState();
const ids = () => state().conversations.map(({ id }) => id);
const active = () => selectActiveConversation(state());

beforeEach(() => {
  savedItems.clear();
  useChatStore.setState(useChatStore.getInitialState(), true);
});

test('starts empty and ignores draft updates, sends and invalid selections without a conversation', () => {
  const initial = state();
  assert.deepEqual(initial.conversations, []);
  assert.equal(initial.activeConversationId, null);
  assert.equal(initial.selectedAuthor, 'user');
  assert.equal(active(), null);
  state().updateDraft('message');
  state().selectConversation('missing');
  assert.equal(state().sendMessage(), false);
  assert.equal(state(), initial);
});

test('creates unique empty conversations and preserves the global author and other drafts', () => {
  const first = state().createConversation();
  state().updateDraft('  first\n draft  ');
  state().toggleAuthor();
  const second = state().createConversation();

  assert.notEqual(first, second);
  assert.equal(state().activeConversationId, second);
  assert.deepEqual(active(), { id: second, messages: [], draft: '' });
  assert.equal(state().selectedAuthor, 'bot');
  assert.deepEqual(ids(), [second, first]);

  state().selectConversation(first);
  assert.equal(active().draft, '  first\n draft  ');
  assert.equal(state().selectedAuthor, 'bot');
  const previous = state();
  state().selectConversation(first);
  state().selectConversation('missing');
  assert.equal(state(), previous);
});

test('sends only to the active history and clears only its draft using the current author', () => {
  const first = state().createConversation();
  state().updateDraft('  unsent\n draft  ');
  const second = state().createConversation();
  state().toggleAuthor();
  state().updateDraft('  hello\nworld  ');

  const snapshots = [];
  const unsubscribe = useChatStore.subscribe((next) => snapshots.push(next));
  assert.equal(state().sendMessage(), true);
  unsubscribe();
  assert.equal(snapshots.length, 1);
  assert.equal(active().draft, '');
  assert.equal(state().selectedAuthor, 'bot');
  const firstMessage = active().messages[0];
  assert.equal(typeof firstMessage.id, 'string');
  assert.deepEqual(firstMessage, {
    id: firstMessage.id, content: 'hello\nworld', author: 'bot',
  });

  state().toggleAuthor();
  state().updateDraft('second message');
  state().sendMessage();
  assert.notEqual(active().messages[1].id, firstMessage.id);
  assert.deepEqual(active().messages.map(({ author }) => author), ['bot', 'user']);
  assert.equal(active().messages[0], firstMessage);
  state().selectConversation(first);
  assert.equal(active().draft, '  unsent\n draft  ');
  assert.deepEqual(active().messages, []);
  state().sendMessage();
  assert.equal(active().messages[0].author, 'user');
  state().selectConversation(second);
  assert.equal(active().messages.length, 2);
});

test('orders by valid sends then empty creation, independently of clock precision', (t) => {
  t.mock.method(Date, 'now', () => 123);
  const first = state().createConversation();
  const second = state().createConversation();
  const third = state().createConversation();
  assert.deepEqual(ids(), [third, second, first]);

  state().selectConversation(first);
  state().updateDraft('first');
  state().sendMessage();
  assert.deepEqual(ids(), [first, third, second]);
  state().selectConversation(second);
  state().updateDraft('second');
  state().sendMessage();
  assert.deepEqual(ids(), [second, first, third]);
  const fourth = state().createConversation();
  assert.deepEqual(ids(), [second, first, fourth, third]);

  state().selectConversation(third);
  state().updateDraft(' \n\t ');
  state().toggleAuthor();
  const previous = state();
  assert.equal(state().sendMessage(), false);
  assert.equal(state(), previous);
  assert.equal(active().draft, ' \n\t ');
  assert.deepEqual(ids(), [second, first, fourth, third]);

  state().selectConversation(first);
  state().updateDraft('latest');
  state().sendMessage();
  assert.deepEqual(ids(), [first, second, fourth, third]);
  assert.deepEqual(active().messages.map(({ content }) => content), ['first', 'latest']);
});

test('ignores sends and draft changes if the active ID is invalid', () => {
  state().createConversation();
  state().updateDraft('preserved');
  useChatStore.setState({ activeConversationId: 'missing' });
  const previous = state();
  assert.equal(active(), null);
  assert.equal(state().sendMessage(), false);
  state().updateDraft('ignored');
  assert.equal(state(), previous);
});

test('persists conversations and sent messages without drafts, selection or global author', async () => {
  const id = state().createConversation();
  state().updateDraft('sent message');
  state().sendMessage();
  state().toggleAuthor();
  state().updateDraft('unsent draft');

  const key = useChatStore.persist.getOptions().name;
  const serialized = localStorage.getItem(key);
  const messages = active().messages;
  assert.deepEqual(JSON.parse(serialized), {
    state: { conversations: [{ id, messages }] }, version: 1,
  });

  useChatStore.setState(useChatStore.getInitialState(), true);
  localStorage.setItem(key, serialized);
  await useChatStore.persist.rehydrate();
  assert.deepEqual(state().conversations, [{ id, messages, draft: '' }]);
  assert.equal(state().activeConversationId, null);
  assert.equal(state().selectedAuthor, 'user');
});
