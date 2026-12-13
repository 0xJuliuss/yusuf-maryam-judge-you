const verdicts = [
  {
    minimumScore: 90,
    title: 'HOLY!',
    message: "Yusuf and Maryam think you're one of their own. Finally, someone with functioning ears.",
    translation: 'ذوقك مطابق تقريباً، نعتبرك واحد من عدنا.',
    accent: 'var(--accent)',
  },
  {
    minimumScore: 55,
    title: 'ACCEPTABLE SPECIMEN',
    message: "Yusuf and Maryam approve of you. Don't let it get to your head.",
    translation: 'مقبول، بس لا تغتر بنفسك.',
    accent: '#e4ebbb',
  },
  {
    minimumScore: 25,
    minimumOverlap: { songs: 20, artists: 20 },
    title: 'QUESTIONABLE',
    message: "Yusuf and Maryam see potential in you. Unfortunately, it's buried under some questionable choices.",
    translation: 'عندك قابلية، بس اختياراتك تحتاج مراجعة.',
    accent: '#f4d77e',
  },
  {
    minimumScore: 10,
    title: 'EAR BREAKER',
    message: 'Yusuf and Maryam are seriously concerned about your Spotify account.',
    translation: 'يوسف ومريم بدوا يقلقون على حسابك.',
    accent: '#ffb47c',
  },
  {
    minimumScore: 0,
    title: 'NPC MUSIC TASTE',
    message: 'Yusuf and Maryam have decided that this is beyond their expertise. Please seek professional help.',
    translation: 'يوسف ومريم قرروا أن حالتك خارج اختصاصهم.',
    accent: '#ffa59b',
  },
]

export const ownerPlaylistVerdict = {
  title: 'ABOVE JUDGMENT',
  message: 'This playlist belongs to Yusuf & Maryam. House rules say only they get to judge your music taste.',
  accent: 'var(--accent)',
}

export function getVerdict({ scorePercent, sharedTrackCount, sharedArtistCount }) {
  return verdicts.find(({ minimumScore, minimumOverlap }) =>
    scorePercent >= minimumScore ||
    (minimumOverlap !== undefined &&
      sharedTrackCount >= minimumOverlap.songs &&
      sharedArtistCount >= minimumOverlap.artists),
  )
}
