import { useCallback, useEffect, useState } from 'react'
import api from '../services/api'

const EMPTY_DATA = {
  projects: [],
  experiences: [],
  educations: [],
  certifications: [],
  skills: [],
  languages: [],
}

function unwrap(response) {
  const payload = response?.data
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload)) return payload
  return []
}

export function usePortfolioData() {
  const [data, setData] = useState(EMPTY_DATA)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [
        projectsRes,
        experiencesRes,
        educationsRes,
        certificationsRes,
        skillsRes,
        languagesRes,
      ] = await Promise.all([
        api.get('/projects'),
        api.get('/experiences'),
        api.get('/educations'),
        api.get('/certifications'),
        api.get('/skills'),
        api.get('/languages'),
      ])

      setData({
        projects: unwrap(projectsRes),
        experiences: unwrap(experiencesRes),
        educations: unwrap(educationsRes),
        certifications: unwrap(certificationsRes),
        skills: unwrap(skillsRes),
        languages: unwrap(languagesRes),
      })
    } catch {
      setError(
        'Unable to connect to the portfolio API. Make sure the Laravel backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  return { data, loading, error, refetch: fetchAll }
}
