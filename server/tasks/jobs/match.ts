import { matchJobToBusinesses } from '../../utils/job-matching'

export default defineTask({
  meta: {
    name: 'jobs:match',
    description: 'Match a newly posted job to eligible service providers and create job matches.',
  },
  async run({ payload }) {
    const jobId = Number((payload as { jobId?: number | string } | undefined)?.jobId)
    if (!Number.isInteger(jobId) || jobId <= 0) {
      return { result: 'skipped', reason: 'invalid_job_id' }
    }

    try {
      const result = await matchJobToBusinesses(jobId)
      return { result: 'ok', jobId, ...result }
    } catch (error) {
      console.error('[jobs:match] failed to match job', { jobId, error })
      throw error
    }
  },
})
