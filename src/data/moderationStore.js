import { supabase } from '../lib/supabase.js'

function check(error) {
  if (error) throw new Error(error.message)
}

async function countRows(query) {
  const { count, error } = await query
  check(error)
  return count ?? 0
}

export const moderationStore = {
  async isModerator() {
    const { data, error } = await supabase.rpc('is_moderator')
    check(error)
    return data === true
  },

  async stats() {
    const [users, suspended, posts, comments] = await Promise.all([
      countRows(supabase.from('profiles').select('id', { count: 'exact', head: true })),
      countRows(supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('is_suspended', true)),
      countRows(supabase.from('social_posts').select('id', { count: 'exact', head: true })),
      countRows(supabase.from('social_comments').select('id', { count: 'exact', head: true })),
    ])
    return { users, suspended, posts, comments }
  },

  async listUsers() {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, display_name, created_at, is_suspended, suspended_reason')
      .order('created_at', { ascending: false })
      .limit(200)
    check(error)
    return data ?? []
  },

  async setSuspended(userId, suspended, reason = '') {
    const { error } = await supabase.rpc('mod_set_suspended', {
      p_user_id: userId,
      p_suspended: suspended,
      p_reason: reason,
    })
    check(error)
  },

  async deletePost(postId, reason) {
    const { error } = await supabase.rpc('mod_delete_post', { p_id: postId, p_reason: reason })
    check(error)
  },

  async deleteComment(commentId, reason) {
    const { error } = await supabase.rpc('mod_delete_comment', { p_id: commentId, p_reason: reason })
    check(error)
  },

  async log(limit = 100) {
    const { data, error } = await supabase
      .from('moderation_log')
      .select('id, created_at, action, target_type, reason')
      .order('created_at', { ascending: false })
      .limit(limit)
    check(error)
    return data ?? []
  },
}
