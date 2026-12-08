import profile from '@content/profile.json'

/** Public, approved contact details (docs/USER_PROFILE.md). Never add private data here. */
export const site = {
  name: profile.name,
  contact: profile.contact,
  cv: profile.cv,
  photo: profile.photo,
} as const
