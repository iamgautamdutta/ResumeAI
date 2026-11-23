ALTER TABLE public.chat_messages
  ADD COLUMN server_generated BOOLEAN NOT NULL DEFAULT false;

REVOKE INSERT, UPDATE, DELETE ON public.analyses FROM authenticated;
GRANT SELECT ON public.analyses TO authenticated;
DROP POLICY IF EXISTS "own analyses" ON public.analyses;
CREATE POLICY "read own analyses"
  ON public.analyses
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

REVOKE INSERT, UPDATE, DELETE ON public.chat_messages FROM authenticated;
GRANT SELECT ON public.chat_messages TO authenticated;
GRANT INSERT (session_id, user_id, role, content)
  ON public.chat_messages TO authenticated;
DROP POLICY IF EXISTS "own messages" ON public.chat_messages;
CREATE POLICY "read own messages"
  ON public.chat_messages
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "insert own user messages"
  ON public.chat_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND role = 'user'
    AND server_generated = false
    AND EXISTS (
      SELECT 1
      FROM public.chat_sessions AS s
      WHERE s.id = chat_messages.session_id
        AND s.user_id = auth.uid()
    )
  );