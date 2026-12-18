import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import TaskCard from './TaskCard'

describe('TaskCard', () => {
  it('renders the task title, description, status and priority', () => {
    const html = renderToStaticMarkup(createElement(TaskCard, {
      task: {
        id: 1,
        title: 'Prepare release',
        description: 'Review the deployment checklist',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: null
      },
      onEdit: vi.fn(),
      onDelete: vi.fn()
    }))

    expect(html).toContain('Prepare release')
    expect(html).toContain('Review the deployment checklist')
    expect(html).toContain('IN PROGRESS')
    expect(html).toContain('HIGH')
  })

  it('escapes user supplied task text', () => {
    const html = renderToStaticMarkup(createElement(TaskCard, {
      task: {
        id: 2,
        title: '<script>alert(1)</script>',
        description: '',
        status: 'TODO',
        priority: 'LOW',
        dueDate: null
      },
      onEdit: vi.fn(),
      onDelete: vi.fn()
    }))

    expect(html).toContain('&lt;script&gt;')
    expect(html).not.toContain('<script>alert(1)</script>')
    expect(html).toContain('No description')
  })
})
