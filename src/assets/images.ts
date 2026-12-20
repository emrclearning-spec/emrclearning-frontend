export const EMRC_CHANNEL_URL = 'https://www.youtube.com/@EmrcOsmania';
export const EMRC_PLAYLISTS_URL = 'https://www.youtube.com/@EmrcOsmania/playlists';
export const SANSKRIT_ACADEMY_URL = 'https://sanskritacademy.net/';

export function getYoutubeThumbnail(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export const STITCH_IMAGES = {
  heroTraining: getYoutubeThumbnail('0gWXWQepgK8'),
  higherEd2047: getYoutubeThumbnail('0QBxWMIfL5g'),
  academicWriting: getYoutubeThumbnail('kv5-E9bQmTQ'),
  climateChange: getYoutubeThumbnail('EWSvAM1xoSI'),
  geographyIndia: getYoutubeThumbnail('1eD3MW6tCnk'),
  socialWorkResearch: getYoutubeThumbnail('sXWUE_Y5x_A'),
  sanskritSem1: getYoutubeThumbnail('ahK427f1aRg'),
  sanskritSandhi: getYoutubeThumbnail('nmqNTSyNv1A'),
  sanskritShabdas: getYoutubeThumbnail('AeGgVnBcy9s'),
  trainerElena:
    'https://lh3.googleusercontent.com/aida/ALJJyrBHAJ9tBrdhnt-ek__4S1GaqI9xVOihiMYS9OJXhvK3VuEAiRWIXzs5T1jMCxJMRsY9PjQHF8Y5ifVnsR5Tb_9UHQ9ZLZp9kb6B-Ornl-rWESi4b3VOz7KGYu10_mSnWrLiZpGRNnWSGW3IgfqjVz9Wn1IHivrQa9fbipLPPy7TSiLW3WwxUcVjVigqyximEno6zVrq0VIjyi31xPrIzWoVbV9J7aQPnT9A65ijD3l8RD-VezcE',
  trainerMarcus:
    'https://lh3.googleusercontent.com/aida/ALJJyrA7nW2vpFJnOe78Jmv_Ba6rTKhuyzTnA2fPBtG3r1ZjajFZoigRoO6XCmpa9711_t9nj15WFdiCQltRjI92HvXftKZ0YUqko4mliGLm1QFaXoJVb2WskJh2aUtXcD__iyafd8YnZkmRt8BpeHKWLcnCAML8Q_hurE5Ng4pj0eBM25ORGLAKOVSCyOUVn2FL6k-L9JWp9cZi7heMF6AZ3LYhd_uDxAIGv4dJ2dcub1awfAoM3R6jv-hD',
  trainerPriya:
    'https://lh3.googleusercontent.com/aida/ALJJyrD6aIuj71pVVDzTcahy0BpwQQlZ47_T4UcYNZCJX_AY3YwOpPrPNuwclQta9N5AAS-XrTrmXWaEiCQbhTD1wOCgn_HDbZtYtD_XloMJqmdHBHz9x_RJeEMc_t6TtQqFdxt4FcLnckjlwntAs8uMe225NjeNtMZXCWUPTSXxHNa7v2vtPu2GU_JmD-fNDD_RxMg4Y2HYDaZRrRfEBBSVIlP_mCX8N9jYc7xKucAusAFUROyB881STw',
} as const;

export const FALLBACK_COURSE_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#4338CA"/><stop offset="100%" stop-color="#7C3AED"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="400" cy="225" r="46" fill="rgba(255,255,255,0.2)"/><polygon points="388,203 388,247 424,225" fill="#FFFFFF"/></svg>`
  );

export const FALLBACK_AVATAR_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#E0E7FF"/><circle cx="64" cy="48" r="22" fill="#4338CA"/><path d="M26 112c6-22 24-32 38-32s32 10 38 32" fill="#4338CA"/></svg>`
  );
