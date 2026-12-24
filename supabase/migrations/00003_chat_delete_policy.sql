-- "New chat" deletes the user's messages. Without a delete policy RLS silently
-- matched zero rows, so the conversation came back on the next refresh.
create policy "Users can delete their own messages"
  on public.chat_messages for delete
  using (auth.uid() = user_id);

-- Chat history is always read newest-first per user.
create index if not exists idx_chat_messages_user_created
  on public.chat_messages(user_id, created_at desc);
