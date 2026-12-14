import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import updateLocale from 'dayjs/plugin/updateLocale'

dayjs.extend(relativeTime)
dayjs.extend(updateLocale)

dayjs.updateLocale('en', {
  relativeTime: {
    future: 'in %s',
    past: '%s',
    s: 'just now',
    m: '1 min ago',
    mm: '%d mins ago',
    h: '1 hour ago',
    hh: '%d hours ago',
    d: 'yesterday',
    dd: '%d days ago',
    M: '1 month ago',
    MM: '%d months ago',
    y: '1 year ago',
    yy: '%d years ago',
  },
})

export function timeAgo(value: string | Date): string {
  return dayjs(value).fromNow()
}
