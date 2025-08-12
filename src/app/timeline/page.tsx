import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TimelineClient from './timeline-client'

export default async function TimelinePage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 公開記録をタイムライン順で取得（ユーザー情報と目標情報も含む）
  const { data: timelineRecords } = await supabase
    .from('records')
    .select(`
      *,
      users (
        id,
        nickname,
        avatar_url
      ),
      goals (
        id,
        title,
        description,
        is_template,
        categories (
          id,
          name,
          type
        )
      )
    `)
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(50)

  // 各記録のいいね数とコメント数を取得
  const recordIds = timelineRecords?.map(record => record.id) || []
  
  const { data: likesData } = recordIds.length > 0 ? await supabase
    .from('likes')
    .select('record_id, user_id, users(nickname)')
    .in('record_id', recordIds) : { data: [] }

  const { data: commentsData } = recordIds.length > 0 ? await supabase
    .from('comments')
    .select('record_id, content, created_at, users(nickname)')
    .in('record_id', recordIds)
    .order('created_at', { ascending: true }) : { data: [] }

  return (
    <TimelineClient 
      user={user} 
      timelineRecords={timelineRecords || []}
      likesData={likesData || []}
      commentsData={commentsData || []}
    />
  )
}