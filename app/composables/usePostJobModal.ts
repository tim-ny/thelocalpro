/**
 * Shared open/close state for the authenticated "Post a job" modal.
 * The modal is mounted once in the dashboard layout.
 */
export function usePostJobModal() {
  const isOpen = useState('post-job-modal-open', () => false)

  return {
    isOpen,
    open: () => { isOpen.value = true },
    close: () => { isOpen.value = false },
  }
}
