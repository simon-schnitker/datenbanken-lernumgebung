import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabaseClient } from '../lib/supabase'

export const useOnboardingStore = defineStore('onboarding', () => {
  const userId = ref(null)

  const tasks = ref({
    hasAccount: false,
    likesCount: 0,
    hasPost: false,
    hasComment: false,
    followsCount: 0,
  })

  const loading = ref(false)

  // Prozess-Status für jede Aufgabe
  const isAccountCreated = computed(() => tasks.value.hasAccount)
  const isLikesCompleted = computed(() => tasks.value.likesCount >= 3)
  const isPostCompleted = computed(() => tasks.value.hasPost)
  const isCommentCompleted = computed(() => tasks.value.hasComment)
  const isFollowsCompleted = computed(() => tasks.value.followsCount >= 2)

  const totalTasks = 5
  const completedTasksCount = computed(() => {
    let count = 0
    if (isAccountCreated.value) count++
    if (isLikesCompleted.value) count++
    if (isPostCompleted.value) count++
    if (isCommentCompleted.value) count++
    if (isFollowsCompleted.value) count++
    return count
  })

  const progressPercentage = computed(() => {
    return Math.round((completedTasksCount.value / totalTasks) * 100)
  })

  const checkProgress = async (currentId) => {
    if (!currentId) {
      userId.value = null
      tasks.value = {
        hasAccount: false,
        likesCount: 0,
        hasPost: false,
        hasComment: false,
        followsCount: 0,
      }
      return
    }

    userId.value = currentId
    tasks.value.hasAccount = true
    loading.value = true

    try {
      // Anzahl der Likes abrufen
      const { count: likesCount, error: likesError } = await supabaseClient
        .from('likes')
        .select('*', { count: 'exact', head: true })
        .eq('nutzer_id', currentId)

      if (!likesError) {
        tasks.value.likesCount = likesCount || 0
      }

      // Prüfen, ob der Nutzer Beiträge erstellt hat
      const { count: postsCount, error: postsError } = await supabaseClient
        .from('beiträge')
        .select('*', { count: 'exact', head: true })
        .eq('nutzer_id', currentId)

      if (!postsError) {
        tasks.value.hasPost = (postsCount || 0) > 0
      }

      // Abrufen, wie viele Kommentare der Nutzer geschrieben hat und ob er auf Beiträge von anderen kommentiert hat
      const { data: commentsData, error: commentsError } = await supabaseClient
        .from('kommentare')
        .select(
          `
          id,
          beiträge:beitrag_id (
            nutzer_id
          )
        `,
        )
        .eq('nutzer_id', currentId)

      if (!commentsError && commentsData) {
        const hasCommentOnOther = commentsData.some((c) => {
          const post = c.beiträge || c.beitrag
          return post && post.nutzer_id !== currentId
        })
        tasks.value.hasComment = hasCommentOnOther
      }

      // Follower-Anzahl abrufen
      const { count: followsCount, error: followsError } = await supabaseClient
        .from('follower')
        .select('*', { count: 'exact', head: true })
        .eq('folger_id', currentId)

      if (!followsError) {
        tasks.value.followsCount = followsCount || 0
      }
    } catch (err) {
      console.error('Error loading onboarding tasks:', err)
    } finally {
      loading.value = false
    }
  }

  function trackLike(isAdded) {
    if (isAdded) {
      tasks.value.likesCount++
    } else {
      tasks.value.likesCount = Math.max(0, tasks.value.likesCount - 1)
    }
  }

  function trackPost() {
    tasks.value.hasPost = true
  }

  function trackComment(postAuthorId) {
    if (userId.value && postAuthorId !== userId.value) {
      tasks.value.hasComment = true
    }
  }

  function trackFollow(isFollowed) {
    if (isFollowed) {
      tasks.value.followsCount++
    } else {
      tasks.value.followsCount = Math.max(0, tasks.value.followsCount - 1)
    }
  }

  return {
    userId,
    tasks,
    loading,
    isAccountCreated,
    isLikesCompleted,
    isPostCompleted,
    isCommentCompleted,
    isFollowsCompleted,
    completedTasksCount,
    progressPercentage,
    checkProgress,
    trackLike,
    trackPost,
    trackComment,
    trackFollow,
  }
})
